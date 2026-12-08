import { createContext, useContext } from "react";

import {
  cookieStore,
  localStorageStore,
  mirroredStore,
  type KeyValueStore,
} from "../device-check/stores";
import type { GiftOption } from "./catalog";
import type {
  CartState,
  CartSummary,
  CheckoutDraft,
  PlacedOrder,
} from "./cart";

export interface ShopStorage {
  cart: KeyValueStore;
  orders: KeyValueStore;
}

export const DEFAULT_SHOP_STORAGE: ShopStorage = {
  cart: mirroredStore(
    localStorageStore("ws.shop.cart"),
    cookieStore("ws_shop_cart"),
  ),
  orders: mirroredStore(
    localStorageStore("ws.shop.orders"),
    cookieStore("ws_shop_orders"),
  ),
};

export interface ShopContextValue {
  cart: CartState;
  summary: CartSummary;
  orders: readonly PlacedOrder[];
  lastAddedNotice: string | null;
  addItem: (input: {
    slug: string;
    sizeId: string;
    flavor: string;
    gift: GiftOption;
    quantity?: number;
    productLabel?: string;
  }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  saveWsgg30: () => void;
  applyCouponCode: (code: string) => { ok: boolean; replaced: boolean };
  removeCoupon: () => void;
  couponSwitchNotice: string | null;
  placeOrder: (
    draft: CheckoutDraft,
    options?: { pointsDiscount?: number },
  ) => PlacedOrder;
  submitOrder: (
    draft: CheckoutDraft,
    options?: { pointsDiscount?: number; idempotencyKey?: string },
  ) => Promise<PlacedOrder>;
  markOrderTransferred: (code: string) => void;
}

export const ShopContext = createContext<ShopContextValue | null>(null);

export const useShop = (): ShopContextValue => {
  const ctx = useContext(ShopContext);
  if (ctx === null) {
    throw new Error("useShop must be used inside a ShopProvider");
  }
  return ctx;
};
