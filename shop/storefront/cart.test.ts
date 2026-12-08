import { describe, expect, it } from "vitest";

import { memoryStore, refusingStore } from "../device-check/memoryStore";
import {
  EMPTY_CART,
  addItemToCart,
  computeCartSummary,
  readCartState,
  setCartItemQuantity,
  validateCheckout,
} from "./cart";
import { normalizeSearchText } from "./catalog";
import {
  discountPercent,
  formatVnd,
  pricePerServing,
  servingSavingsPercent,
} from "./format";

describe("storefront formatting and per-serving math", () => {
  it("formats VND amounts with dot thousand separators", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(3_650_000)).toBe("3.650.000đ");
    expect(formatVnd(-30_000)).toBe("-30.000đ");
  });

  it("computes discount percentage and per-serving savings", () => {
    expect(discountPercent(3_650_000, 3_850_000)).toBe(5);
    expect(discountPercent(500_000, 500_000)).toBeNull();
    expect(pricePerServing(3_650_000, 74)).toBe(49_300);
    expect(servingSavingsPercent(3_000_000, 50, 3_650_000, 74)).toBe(18);
  });

  it("matches Vietnamese queries without diacritics", () => {
    expect(normalizeSearchText("Sữa tăng cân")).toContain(
      normalizeSearchText("tang can"),
    );
    expect(normalizeSearchText("Dầu cá Omega-3")).toContain(
      normalizeSearchText("dau ca"),
    );
  });
});

describe("cart calculations and storage resilience", () => {
  it("includes physical gift when selected and applies WSGG30 above 1,000,000 VND", () => {
    const withWhey = addItemToCart(
      { ...EMPTY_CART, savedCoupon: "WSGG30", appliedCoupon: "WSGG30" },
      {
        slug: "100-whey-gold-standard-5lbs-2-3kg-13-2x",
        sizeId: "s1",
        flavor: "Cookies & Cream",
        gift: "hop-dung-vitamin-wheyshop",
      },
    );

    const summary = computeCartSummary(withWhey);

    expect(summary.totalItems).toBe(1);
    expect(summary.shakerGiftCount).toBe(1);
    expect(summary.subtotal).toBe(2_950_000);
    expect(summary.couponApplied).toBe(true);
    expect(summary.couponSavings).toBe(30_000);
    expect(summary.shippingFee).toBe(0);
    expect(summary.total).toBe(2_920_000);
  });

  it("deducts 30,000 VND per tub when customer declines the shaker gift", () => {
    const cart = addItemToCart(EMPTY_CART, {
      slug: "nutrabio-whey-protein-isolate-5lbs-74-servings",
      sizeId: "s1",
      flavor: "Creamy Vanilla",
      gift: "discount30k",
      quantity: 2,
    });

    const summary = computeCartSummary(cart);

    expect(summary.shakerGiftCount).toBe(0);
    expect(summary.noGiftSavings).toBe(60_000);
    expect(summary.total).toBe(7_240_000);
  });

  it("does not apply WSGG30 when subtotal is below 1,000,000 VND", () => {
    const cart = addItemToCart(
      { ...EMPTY_CART, appliedCoupon: "WSGG30" },
      {
        slug: "now-omega-3-90-vien",
        sizeId: "s1",
        flavor: "Nguyên bản",
        gift: "none",
      },
    );

    const summary = computeCartSummary(cart);

    expect(summary.couponApplied).toBe(false);
    expect(summary.hasFreeShipping).toBe(true);
    expect(summary.total).toBe(350_000);
  });

  it("marks shipping as not free when cart only contains non-freeship items", () => {
    const cart = addItemToCart(EMPTY_CART, {
      slug: "hop-dung-vitamin-wheyshop",
      sizeId: "s1",
      flavor: "",
      gift: "none",
    });

    const summary = computeCartSummary(cart);

    expect(summary.hasFreeShipping).toBe(false);
    expect(summary.total).toBe(150_000);
  });

  it("removes line when quantity drops to zero and falls back cleanly on broken storage", () => {
    const added = addItemToCart(EMPTY_CART, {
      slug: "now-omega-3-90-vien",
      sizeId: "s1",
      flavor: "Nguyên bản",
      gift: "none",
    });
    const removed = setCartItemQuantity(added, added.items[0].key, 0);
    expect(removed.items).toHaveLength(0);

    expect(readCartState(refusingStore())).toEqual(EMPTY_CART);
    expect(readCartState(memoryStore("{bad json"))).toEqual(EMPTY_CART);
  });

  it("applies real Dymatize ISO 100 1.34Lbs retail/VIP price and per-qty gift discount", () => {
    const oneTub = addItemToCart(EMPTY_CART, {
      slug: "dymatize-iso-100-1-34-lbs-20-servings",
      sizeId: "s1",
      flavor: "Fruity Pebbles",
      gift: "khong-qua-giam-30-000d",
    });
    const regularOne = computeCartSummary(oneTub, { isVip: false });
    expect(regularOne.subtotal).toBe(1_500_000);
    expect(regularOne.noGiftSavings).toBe(30_000);
    expect(regularOne.total).toBe(1_470_000);

    const vipOne = computeCartSummary(oneTub, { isVip: true });
    expect(vipOne.subtotal).toBe(1_430_000);
    expect(vipOne.noGiftSavings).toBe(30_000);
    expect(vipOne.total).toBe(1_400_000);

    const twoTubs = setCartItemQuantity(oneTub, oneTub.items[0].key, 2);
    const regularTwo = computeCartSummary(twoTubs, { isVip: false });
    expect(regularTwo.noGiftSavings).toBe(60_000);
    expect(regularTwo.total).toBe(2_940_000);
  });

  it("enforces single voucher only (WSGG30 vs VIP100) and respects VIP monthly limit", () => {
    const baseCart = addItemToCart(EMPTY_CART, {
      slug: "dymatize-iso-100-1-34-lbs-20-servings",
      sizeId: "s1",
      flavor: "Fruity Pebbles",
      gift: "khong-qua-giam-30-000d",
    });
    const withWsgg = computeCartSummary(
      { ...baseCart, appliedCoupon: "WSGG30" },
      { isVip: true },
    );
    expect(withWsgg.appliedCouponCode).toBe("WSGG30");
    expect(withWsgg.couponSavings).toBe(30_000);

    const withVip = computeCartSummary(
      { ...baseCart, appliedCoupon: "VIP100" },
      { isVip: true, vipVoucherUsedThisMonth: false },
    );
    expect(withVip.appliedCouponCode).toBe("VIP100");
    expect(withVip.couponSavings).toBe(100_000);

    const vipAlreadyUsed = computeCartSummary(
      { ...baseCart, appliedCoupon: "VIP100" },
      { isVip: true, vipVoucherUsedThisMonth: true },
    );
    expect(vipAlreadyUsed.couponApplied).toBe(false);
    expect(vipAlreadyUsed.couponMessage).toBe("Đã dùng tháng này");
  });
});

describe("checkout validation", () => {
  it("rejects invalid Vietnamese mobile numbers and missing shipping address", () => {
    const errors = validateCheckout({
      phone: "12345",
      customerName: "A",
      deliveryMode: "shipping",
      address: "HN",
      pickupBranch: "hn",
      paymentMethod: "qr",
      note: "",
    });

    expect(errors).toEqual({
      phone: "invalid_phone",
      customerName: "invalid_name",
      address: "invalid_address",
    });
  });

  it("allows store pickup without requiring a street address", () => {
    const errors = validateCheckout({
      phone: "0912 345 678",
      customerName: "Nguyen Van An",
      deliveryMode: "pickup",
      address: "",
      pickupBranch: "hcm",
      paymentMethod: "cod",
      note: "",
    });

    expect(errors).toEqual({});
  });
});
