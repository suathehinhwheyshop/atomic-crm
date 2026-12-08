import * as z from "zod/mini";

import type { KeyValueStore } from "../device-check/stores";
import {
  findProduct,
  findSize,
  findWebVoucher,
  isClearanceProduct,
  isProductInVoucherScope,
  resolveProductGift,
  type BranchId,
  type GiftOption,
  type Product,
  type ProductGift,
  type ProductSize,
} from "./catalog";
import { computeVipPrice, VIP_MONTHLY_VOUCHER } from "./loyalty";

const BRANCH_IDS = ["hn", "vinh", "dn", "hcm"] as const;
const DELIVERY_MODES = ["shipping", "pickup"] as const;
const PAYMENT_METHODS = ["qr", "cod"] as const;

export type DeliveryMode = (typeof DELIVERY_MODES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

const cartItemSchema = z.object({
  key: z.string(),
  slug: z.string(),
  sizeId: z.string(),
  flavor: z.string(),
  gift: z.string(),
  quantity: z.number(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

const cartStateSchema = z.object({
  items: z.array(cartItemSchema),
  savedCoupon: z.nullable(z.string()),
  appliedCoupon: z.nullable(z.string()),
});

export type CartState = z.infer<typeof cartStateSchema>;

export const EMPTY_CART: CartState = {
  items: [],
  savedCoupon: null,
  appliedCoupon: null,
};

export const buildItemKey = (
  slug: string,
  sizeId: string,
  flavor: string,
  gift: GiftOption,
): string => `${slug}::${sizeId}::${flavor}::${gift}`;

export interface ResolvedCartLine {
  item: CartItem;
  product: Product;
  size: ProductSize;
  resolvedGift: ProductGift | null;
  unitPrice: number;
  regularLineTotal: number;
  vipSavings: number;
  lineTotal: number;
  noGiftDiscount: number;
}

export interface CartSummary {
  lines: ResolvedCartLine[];
  totalItems: number;
  shakerGiftCount: number;
  regularSubtotal: number;
  vipSavings: number;
  subtotal: number;
  noGiftSavings: number;
  couponSavings: number;
  couponApplied: boolean;
  appliedCouponCode: string | null;
  couponMessage: string | null;
  hasFreeShipping: boolean;
  shippingFee: number;
  total: number;
}

export interface CartSummaryOptions {
  isVip?: boolean;
  vipVoucherUsedThisMonth?: boolean;
  usedOneTimeVouchers?: readonly string[];
  now?: Date;
}

const isVoucherExpired = (expiresAt: string | null, now: Date): boolean => {
  if (!expiresAt) return false;
  const iso = expiresAt.replace(" ", "T") + "+07:00";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return false;
  return now.getTime() > ts;
};

export const computeCartSummary = (
  state: CartState,
  options?: CartSummaryOptions,
): CartSummary => {
  const isVip = options?.isVip === true;
  const vipVoucherUsedThisMonth = options?.vipVoucherUsedThisMonth === true;
  const usedOneTimeVouchers = options?.usedOneTimeVouchers ?? [];
  const now = options?.now ?? new Date();
  const lines: ResolvedCartLine[] = [];

  for (const item of state.items) {
    if (item.quantity <= 0) continue;
    const product = findProduct(item.slug);
    if (product === undefined) continue;
    const size = findSize(product, item.sizeId);
    const resolvedGift = resolveProductGift(product, item.gift);
    const effectiveGift: GiftOption = resolvedGift?.id ?? "none";
    const isClearance = isClearanceProduct(product);
    const unitPrice =
      isVip && !isClearance
        ? computeVipPrice(size.price, false, size.vipPrice)
        : size.price;
    const regularLineTotal = size.price * item.quantity;
    const lineTotal = unitPrice * item.quantity;
    const vipSavings = Math.max(0, regularLineTotal - lineTotal);
    const noGiftDiscount =
      resolvedGift?.type === "giam_tien"
        ? resolvedGift.value * item.quantity
        : 0;
    lines.push({
      item: { ...item, gift: effectiveGift },
      product,
      size,
      resolvedGift,
      unitPrice,
      regularLineTotal,
      vipSavings,
      lineTotal,
      noGiftDiscount,
    });
  }

  const totalItems = lines.reduce((sum, line) => sum + line.item.quantity, 0);
  const shakerGiftCount = lines.reduce(
    (sum, line) =>
      line.resolvedGift?.type === "tang_qua" ? sum + line.item.quantity : sum,
    0,
  );
  const regularSubtotal = lines.reduce(
    (sum, line) => sum + line.regularLineTotal,
    0,
  );
  const vipSavings = lines.reduce((sum, line) => sum + line.vipSavings, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const noGiftSavings = lines.reduce(
    (sum, line) => sum + line.noGiftDiscount,
    0,
  );

  const afterNoGift = Math.max(0, subtotal - noGiftSavings);
  const rawCode = state.appliedCoupon?.trim().toUpperCase() ?? null;

  let couponApplied = false;
  let couponSavings = 0;
  let appliedCouponCode: string | null = null;
  let couponMessage: string | null = null;

  if (rawCode === VIP_MONTHLY_VOUCHER.code) {
    const eligibleVipSubtotal = lines.reduce(
      (sum, line) =>
        isClearanceProduct(line.product)
          ? sum
          : sum + Math.max(0, line.lineTotal - line.noGiftDiscount),
      0,
    );
    if (!isVip) {
      couponMessage = "Voucher VIP 100.000đ chỉ dành cho khách hàng VIP.";
    } else if (vipVoucherUsedThisMonth) {
      couponMessage = "Đã dùng tháng này";
    } else if (eligibleVipSubtotal < VIP_MONTHLY_VOUCHER.minSubtotal) {
      couponMessage = "Voucher VIP áp dụng cho đơn từ 1.000.000đ.";
    } else {
      couponApplied = true;
      appliedCouponCode = VIP_MONTHLY_VOUCHER.code;
      couponSavings = Math.min(
        eligibleVipSubtotal,
        VIP_MONTHLY_VOUCHER.discount,
      );
    }
  } else if (rawCode) {
    const webVoucher = findWebVoucher(rawCode);
    if (webVoucher !== undefined) {
      const eligibleSubtotal = lines.reduce(
        (sum, line) =>
          isProductInVoucherScope(line.product.slug, webVoucher)
            ? sum + Math.max(0, line.lineTotal - line.noGiftDiscount)
            : sum,
        0,
      );
      if (isVoucherExpired(webVoucher.expiresAt, now)) {
        couponMessage = `Mã ${webVoucher.code} đã hết hạn.`;
      } else if (
        webVoucher.onePerCustomer &&
        usedOneTimeVouchers.includes(webVoucher.code)
      ) {
        couponMessage = `Mã ${webVoucher.code} chỉ dùng 1 lần mỗi khách.`;
      } else if (eligibleSubtotal <= 0) {
        couponMessage = `Giỏ hàng chưa có sản phẩm áp dụng mã ${webVoucher.code}.`;
      } else if (eligibleSubtotal < webVoucher.minSubtotal) {
        couponMessage = `Cần đơn sản phẩm áp dụng từ ${webVoucher.minSubtotal.toLocaleString("vi-VN")}đ để dùng ${webVoucher.code}.`;
      } else {
        couponApplied = true;
        appliedCouponCode = webVoucher.code;
        if (webVoucher.type === "percent") {
          const pctDiscount = Math.floor(
            (eligibleSubtotal * webVoucher.value) / 100,
          );
          couponSavings = Math.min(
            eligibleSubtotal,
            webVoucher.maxDiscount > 0
              ? webVoucher.maxDiscount
              : eligibleSubtotal,
            pctDiscount,
          );
        } else {
          couponSavings = Math.min(eligibleSubtotal, webVoucher.value);
        }
      }
    }
  }

  // Each product carries mien_phi_giao_hang (1 = free shipping, 0 = accessories
  // and clearance). Orders with at least one eligible product ship free; orders
  // containing only non-freeship items have shipping confirmed with the customer
  // (no invented flat fee).
  const hasFreeShipping =
    lines.length > 0 && lines.some((line) => line.product.freeShipping);
  const shippingFee = 0;
  const total = Math.max(0, afterNoGift - couponSavings + shippingFee);

  return {
    lines,
    totalItems,
    shakerGiftCount,
    regularSubtotal,
    vipSavings,
    subtotal,
    noGiftSavings,
    couponSavings,
    couponApplied,
    appliedCouponCode,
    couponMessage,
    hasFreeShipping,
    shippingFee,
    total,
  };
};

export const addItemToCart = (
  state: CartState,
  input: {
    slug: string;
    sizeId: string;
    flavor: string;
    gift: GiftOption;
    quantity?: number;
  },
): CartState => {
  const rawQty = input.quantity ?? 1;
  if (!Number.isFinite(rawQty)) return state;
  const addQty = Math.max(1, Math.min(20, Math.round(rawQty)));
  const product = findProduct(input.slug);
  const normalizedGift: GiftOption = product?.hasShakerGift
    ? input.gift
    : "none";
  const key = buildItemKey(
    input.slug,
    input.sizeId,
    input.flavor,
    normalizedGift,
  );
  const existing = state.items.find((entry) => entry.key === key);
  if (existing !== undefined) {
    return {
      ...state,
      items: state.items.map((entry) =>
        entry.key === key
          ? { ...entry, quantity: Math.min(20, entry.quantity + addQty) }
          : entry,
      ),
    };
  }
  return {
    ...state,
    items: [
      ...state.items,
      {
        key,
        slug: input.slug,
        sizeId: input.sizeId,
        flavor: input.flavor,
        gift: normalizedGift,
        quantity: addQty,
      },
    ],
  };
};

export const setCartItemQuantity = (
  state: CartState,
  key: string,
  quantity: number,
): CartState => {
  if (!Number.isFinite(quantity)) return state;
  const nextQty = Math.round(quantity);
  if (nextQty <= 0) {
    return {
      ...state,
      items: state.items.filter((entry) => entry.key !== key),
    };
  }
  return {
    ...state,
    items: state.items.map((entry) =>
      entry.key === key ? { ...entry, quantity: Math.min(20, nextQty) } : entry,
    ),
  };
};

export const readCartState = (store: KeyValueStore): CartState => {
  try {
    const raw = store.read();
    if (raw === null) return EMPTY_CART;
    const parsed = cartStateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return EMPTY_CART;
    return {
      ...parsed.data,
      items: parsed.data.items.filter(
        (item) => item.quantity > 0 && item.quantity <= 20,
      ),
    };
  } catch {
    return EMPTY_CART;
  }
};

const orderLineSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  quantity: z.number(),
  lineTotal: z.number(),
  isGift: z.boolean(),
});

const placedOrderSchema = z.object({
  code: z.string(),
  createdAt: z.string(),
  customerName: z.string(),
  phone: z.string(),
  deliveryMode: z.enum(DELIVERY_MODES),
  address: z.string(),
  pickupBranch: z.enum(BRANCH_IDS),
  paymentMethod: z.enum(PAYMENT_METHODS),
  note: z.string(),
  subtotal: z.number(),
  discountTotal: z.number(),
  total: z.number(),
  transferConfirmedByCustomer: z.boolean(),
  lines: z.array(orderLineSchema),
});

export type PlacedOrder = z.infer<typeof placedOrderSchema>;

const ordersSchema = z.array(placedOrderSchema);

export const readOrders = (store: KeyValueStore): PlacedOrder[] => {
  try {
    const raw = store.read();
    if (raw === null) return [];
    const parsed = ordersSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
};

export interface CheckoutDraft {
  phone: string;
  customerName: string;
  deliveryMode: DeliveryMode;
  address: string;
  pickupBranch: BranchId;
  paymentMethod: PaymentMethod;
  note: string;
}

export interface CheckoutErrors {
  phone?: string;
  customerName?: string;
  address?: string;
}

const VN_PHONE_PATTERN = /^0[35789]\d{8}$/;

export const normalizePhone = (value: string): string =>
  value.replace(/[\s.-]/g, "");

export const validateCheckout = (draft: CheckoutDraft): CheckoutErrors => {
  const errors: CheckoutErrors = {};
  const phone = normalizePhone(draft.phone);
  if (!VN_PHONE_PATTERN.test(phone)) {
    errors.phone = "invalid_phone";
  }
  if (draft.customerName.trim().length < 2) {
    errors.customerName = "invalid_name";
  }
  if (draft.deliveryMode === "shipping" && draft.address.trim().length < 8) {
    errors.address = "invalid_address";
  }
  return errors;
};
