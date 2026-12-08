import * as z from "zod/mini";

import type { KeyValueStore } from "../device-check/stores";
import {
  COUPON_WSGG30,
  NO_GIFT_DISCOUNT,
  findProduct,
  findSize,
  isClearanceProduct,
  type BranchId,
  type GiftOption,
  type Product,
  type ProductSize,
} from "./catalog";
import { computeVipPrice } from "./loyalty";

const GIFT_OPTIONS = ["shaker", "discount30k", "none"] as const;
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
  gift: z.enum(GIFT_OPTIONS),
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
  hasFreeShipping: boolean;
  shippingFee: number;
  total: number;
}

export const computeCartSummary = (
  state: CartState,
  options?: { isVip?: boolean },
): CartSummary => {
  const isVip = options?.isVip === true;
  const lines: ResolvedCartLine[] = [];

  for (const item of state.items) {
    if (item.quantity <= 0) continue;
    const product = findProduct(item.slug);
    if (product === undefined) continue;
    const size = findSize(product, item.sizeId);
    const effectiveGift: GiftOption = product.hasShakerGift
      ? item.gift
      : "none";
    const isClearance = isClearanceProduct(product);
    const unitPrice =
      isVip && !isClearance ? computeVipPrice(size.price, false) : size.price;
    const regularLineTotal = size.price * item.quantity;
    const lineTotal = unitPrice * item.quantity;
    const vipSavings = Math.max(0, regularLineTotal - lineTotal);
    const noGiftDiscount =
      effectiveGift === "discount30k" ? NO_GIFT_DISCOUNT * item.quantity : 0;
    lines.push({
      item: { ...item, gift: effectiveGift },
      product,
      size,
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
      line.item.gift === "shaker" ? sum + line.item.quantity : sum,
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
  const wantsWsgg30 =
    state.appliedCoupon?.trim().toUpperCase() === COUPON_WSGG30.code;
  const couponApplied = wantsWsgg30 && afterNoGift >= COUPON_WSGG30.minSubtotal;
  const couponSavings = couponApplied ? COUPON_WSGG30.discount : 0;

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
