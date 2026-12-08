import {
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { COUPON_WSGG30, findWebVoucher } from "./catalog";
import {
  addItemToCart,
  computeCartSummary,
  normalizePhone,
  readCartState,
  readOrders,
  setCartItemQuantity,
  type CartState,
  type PlacedOrder,
  type ResolvedCartLine,
} from "./cart";
import { monthKeyOf, todayDateKey, VIP_MONTHLY_VOUCHER } from "./loyalty";
import { LoyaltyContext } from "./useLoyalty";
import { createIdempotencyKey, submitOrderToBackend } from "./orderApi";
import {
  DEFAULT_SHOP_STORAGE,
  ShopContext,
  type ShopContextValue,
  type ShopStorage,
} from "./useShop";

const generateOrderCode = (existingCount: number): string => {
  const seq = 1024 + existingCount;
  return `WS-${seq}`;
};

export function ShopProvider({
  storage = DEFAULT_SHOP_STORAGE,
  children,
}: {
  storage?: ShopStorage;
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartState>(() =>
    readCartState(storage.cart),
  );
  const [orders, setOrders] = useState<PlacedOrder[]>(() =>
    readOrders(storage.orders),
  );
  const [lastAddedNotice, setLastAddedNotice] = useState<string | null>(null);
  const [couponSwitchNotice, setCouponSwitchNotice] = useState<string | null>(
    null,
  );

  useEffect(() => {
    try {
      storage.cart.write(JSON.stringify(cart));
    } catch {
      // In-memory state stays usable even when browser storage is blocked.
    }
  }, [storage.cart, cart]);

  useEffect(() => {
    try {
      storage.orders.write(JSON.stringify(orders));
    } catch {
      // In-memory orders remain visible for the current session.
    }
  }, [storage.orders, orders]);

  useEffect(() => {
    if (lastAddedNotice === null) return undefined;
    const timer = window.setTimeout(() => setLastAddedNotice(null), 1800);
    return () => window.clearTimeout(timer);
  }, [lastAddedNotice]);

  const loyaltyCtx = useContext(LoyaltyContext);
  const isVip = loyaltyCtx?.loyalty.isVip ?? false;
  const currentMonth = monthKeyOf(todayDateKey());
  const vipVoucherUsedThisMonth =
    loyaltyCtx?.loyalty.vipVoucherUsedMonth === currentMonth;
  const rawUsedVouchers = loyaltyCtx?.loyalty.usedOneTimeVouchers;
  const summaryOptions = useMemo(
    () => ({
      isVip,
      vipVoucherUsedThisMonth,
      usedOneTimeVouchers: rawUsedVouchers ?? [],
    }),
    [isVip, vipVoucherUsedThisMonth, rawUsedVouchers],
  );

  const summary = useMemo(
    () => computeCartSummary(cart, summaryOptions),
    [cart, summaryOptions],
  );

  const buildOrderLines = (
    resolvedLines: readonly ResolvedCartLine[],
  ): PlacedOrder["lines"] =>
    resolvedLines.map((line) => {
      const giftTag = line.resolvedGift ? `Quà: ${line.resolvedGift.name}` : "";
      const subtitle = [line.item.flavor, giftTag].filter(Boolean).join(" · ");
      return {
        title: `${line.product.shortName} (${line.size.label})`,
        subtitle,
        quantity: line.item.quantity,
        lineTotal: Math.max(0, line.lineTotal - line.noGiftDiscount),
        isGift: false,
      };
    });

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      summary,
      orders,
      lastAddedNotice,
      couponSwitchNotice,
      addItem: ({ productLabel, ...input }) => {
        setCart((current) => {
          const next = addItemToCart(current, input);
          if (
            next.savedCoupon === COUPON_WSGG30.code &&
            next.appliedCoupon === null
          ) {
            return { ...next, appliedCoupon: COUPON_WSGG30.code };
          }
          return next;
        });
        setLastAddedNotice(productLabel ?? "OK");
      },
      updateQuantity: (key, quantity) => {
        setCart((current) => setCartItemQuantity(current, key, quantity));
      },
      saveWsgg30: () => {
        setCart((current) => ({
          ...current,
          savedCoupon: COUPON_WSGG30.code,
          appliedCoupon: COUPON_WSGG30.code,
        }));
      },
      applyCouponCode: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        const isValid =
          normalized === VIP_MONTHLY_VOUCHER.code ||
          findWebVoucher(normalized) !== undefined;
        if (!isValid) return { ok: false, replaced: false };
        const prev = cart.appliedCoupon?.trim().toUpperCase() ?? null;
        const replaced = prev !== null && prev !== normalized;
        setCart((current) => ({
          ...current,
          savedCoupon: normalized,
          appliedCoupon: normalized,
        }));
        setCouponSwitchNotice(replaced ? "Mỗi đơn chỉ dùng 1 mã" : null);
        return { ok: true, replaced };
      },
      removeCoupon: () => {
        setCouponSwitchNotice(null);
        setCart((current) => ({ ...current, appliedCoupon: null }));
      },
      placeOrder: (draft, options) => {
        const currentSummary = computeCartSummary(cart, summaryOptions);
        const pointsDiscount = Math.max(
          0,
          Math.min(currentSummary.total, options?.pointsDiscount ?? 0),
        );
        const code = generateOrderCode(orders.length);
        const orderLines = buildOrderLines(currentSummary.lines);
        const created: PlacedOrder = {
          code,
          createdAt: new Date().toISOString(),
          customerName: draft.customerName.trim(),
          phone: normalizePhone(draft.phone),
          deliveryMode: draft.deliveryMode,
          address: draft.address.trim(),
          pickupBranch: draft.pickupBranch,
          paymentMethod: draft.paymentMethod,
          note: draft.note.trim(),
          subtotal: currentSummary.regularSubtotal,
          discountTotal:
            currentSummary.vipSavings +
            currentSummary.noGiftSavings +
            currentSummary.couponSavings +
            pointsDiscount,
          total: Math.max(0, currentSummary.total - pointsDiscount),
          transferConfirmedByCustomer: false,
          lines: orderLines,
        };
        setOrders((current) => [created, ...current]);
        setCart((current) => ({
          ...current,
          items: [],
          appliedCoupon: null,
        }));
        return created;
      },
      submitOrder: async (draft, options) => {
        const currentSummary = computeCartSummary(cart, summaryOptions);
        const pointsDiscount = Math.max(
          0,
          Math.min(currentSummary.total, options?.pointsDiscount ?? 0),
        );
        const fallbackCode = generateOrderCode(orders.length);
        const orderLines = buildOrderLines(currentSummary.lines);
        const candidate: PlacedOrder = {
          code: fallbackCode,
          createdAt: new Date().toISOString(),
          customerName: draft.customerName.trim(),
          phone: normalizePhone(draft.phone),
          deliveryMode: draft.deliveryMode,
          address: draft.address.trim(),
          pickupBranch: draft.pickupBranch,
          paymentMethod: draft.paymentMethod,
          note: draft.note.trim(),
          subtotal: currentSummary.regularSubtotal,
          discountTotal:
            currentSummary.vipSavings +
            currentSummary.noGiftSavings +
            currentSummary.couponSavings +
            pointsDiscount,
          total: Math.max(0, currentSummary.total - pointsDiscount),
          transferConfirmedByCustomer: false,
          lines: orderLines,
        };

        const result = await submitOrderToBackend({
          idempotencyKey: options?.idempotencyKey ?? createIdempotencyKey(),
          order: candidate,
          couponCode: currentSummary.appliedCouponCode,
          isVip,
          pointsUsed: pointsDiscount,
        });

        const created: PlacedOrder = {
          ...candidate,
          code: result.code,
        };
        setOrders((current) => [created, ...current]);
        setCart((current) => ({
          ...current,
          items: [],
          appliedCoupon: null,
        }));
        return created;
      },
      markOrderTransferred: (code) => {
        setOrders((current) =>
          current.map((order) =>
            order.code === code
              ? { ...order, transferConfirmedByCustomer: true }
              : order,
          ),
        );
      },
    }),
    [
      cart,
      isVip,
      summaryOptions,
      summary,
      orders,
      lastAddedNotice,
      couponSwitchNotice,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
