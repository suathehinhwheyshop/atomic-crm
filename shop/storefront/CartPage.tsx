import { ArrowLeft, Minus, Plus, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  CART_UPSELL_SLUG,
  COUPON_WSGG30,
  SHAKER_GIFT,
  findProduct,
  findSize,
} from "./catalog";
import { formatVnd } from "./format";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

export function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    summary,
    addItem,
    updateQuantity,
    applyCouponCode,
    removeCoupon,
  } = useShop();
  const [couponInput, setCouponInput] = useState(
    () => cart.appliedCoupon ?? cart.savedCoupon ?? "",
  );
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  const upsellProduct = findProduct(CART_UPSELL_SLUG);
  const hasUpsellInCart = summary.lines.some(
    (line) => line.product.slug === CART_UPSELL_SLUG,
  );

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  const handleApplyCoupon = (event: FormEvent) => {
    event.preventDefault();
    const ok = applyCouponCode(couponInput);
    setCouponFeedback(
      ok ? null : `Mã chưa hợp lệ (thử ${COUPON_WSGG30.code}).`,
    );
  };

  if (summary.lines.length === 0) {
    return (
      <ShopShell showMiniCart={false}>
        <header className="sticky top-0 z-20 flex items-center gap-2 bg-card px-2 py-2.5 shadow-[0_1px_0_var(--color-line)]">
          <button
            type="button"
            onClick={handleBack}
            aria-label={shopMessages.backButtonLabel}
            className="grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-extrabold text-ink">
            {shopMessages.cart.title(0)}
          </h1>
        </header>

        <div className="mx-3.5 mt-6 rounded-2xl bg-card p-6 text-center shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <h2 className="text-base font-bold text-ink">
            {shopMessages.cart.emptyTitle}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {shopMessages.cart.emptyHint}
          </p>
          <Link
            to="/danh-muc"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white"
          >
            {shopMessages.cart.browseButton}
          </Link>
        </div>
      </ShopShell>
    );
  }

  const stickyCheckout = (
    <div className="flex items-center justify-between border-t border-line bg-card/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      <div>
        <span className="block text-xs text-muted">
          {shopMessages.cart.total}
        </span>
        <strong className="text-lg font-extrabold text-brand-ink">
          {formatVnd(summary.total)}
        </strong>
      </div>
      <Link
        to="/dat-hang"
        className="rounded-xl bg-brand px-6 py-3 text-sm font-extrabold text-white active:opacity-85"
      >
        {shopMessages.cart.checkoutCta}
      </Link>
    </div>
  );

  return (
    <ShopShell
      showBottomTabs={false}
      showMiniCart={false}
      stickyBottom={stickyCheckout}
    >
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-card px-2 py-2.5 shadow-[0_1px_0_var(--color-line)]">
        <button
          type="button"
          onClick={handleBack}
          aria-label={shopMessages.backButtonLabel}
          className="grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-extrabold text-ink">
          {shopMessages.cart.title(summary.totalItems)}
        </h1>
      </header>

      <div
        className={`mx-3.5 mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
          summary.hasFreeShipping
            ? "bg-good-weak text-good"
            : "bg-amber-50 text-amber-900"
        }`}
      >
        <Truck className="h-4 w-4 shrink-0" />
        <span>
          {summary.hasFreeShipping
            ? shopMessages.cart.freeshipBanner
            : shopMessages.cart.nonFreeshipBanner}
        </span>
      </div>

      <section className="mx-3.5 mt-3 divide-y divide-line overflow-hidden rounded-2xl bg-card shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
        {summary.lines.map((line) => (
          <div key={line.item.key} className="flex items-start gap-3 p-3.5">
            <Link
              to={`/san-pham/${line.product.slug}`}
              className="h-15 w-15 shrink-0 overflow-hidden rounded-xl bg-white p-0.5 ring-1 ring-line"
            >
              {line.product.images.length > 0 ? (
                <img
                  src={line.product.images[0]}
                  alt={line.product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <ProductArtwork
                  kind={line.product.artwork}
                  accentColor={line.product.accentColor}
                />
              )}
            </Link>

            <div className="min-w-0 flex-1 text-xs">
              <Link
                to={`/san-pham/${line.product.slug}`}
                className="block truncate text-[13.5px] font-bold text-ink"
              >
                {line.product.shortName} ({line.size.label})
              </Link>
              <span className="text-muted">{line.item.flavor}</span>
              {line.noGiftDiscount > 0 && (
                <span className="mt-0.5 block text-[11px] font-semibold text-good">
                  {shopMessages.cart.noGiftApplied}
                </span>
              )}

              <div className="mt-2 inline-flex items-center rounded-lg bg-paper ring-1 ring-line">
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(line.item.key, line.item.quantity - 1)
                  }
                  aria-label={`${shopMessages.cart.decreaseQty}: ${line.product.shortName}`}
                  className="grid h-8 w-8 place-items-center text-ink active:opacity-70"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <strong className="min-w-7 text-center text-xs">
                  {line.item.quantity}
                </strong>
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(line.item.key, line.item.quantity + 1)
                  }
                  aria-label={`${shopMessages.cart.increaseQty}: ${line.product.shortName}`}
                  className="grid h-8 w-8 place-items-center text-ink active:opacity-70"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="text-right text-xs">
              <strong className="block text-sm font-extrabold text-ink">
                {formatVnd(line.lineTotal - line.noGiftDiscount)}
              </strong>
              {line.size.compareAtPrice !== undefined && (
                <s className="text-muted">
                  {formatVnd(line.size.compareAtPrice * line.item.quantity)}
                </s>
              )}
            </div>
          </div>
        ))}

        {summary.shakerGiftCount > 0 && (
          <div className="flex items-center gap-3 bg-brand-weak/30 p-3.5">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
              <ProductArtwork kind={SHAKER_GIFT.artwork} />
            </div>
            <div className="flex-1 text-xs">
              <strong className="block text-[13px] text-ink">
                {SHAKER_GIFT.name}
              </strong>
              <span className="mr-1.5 inline-block rounded-full bg-brand-weak px-2 py-0.5 text-[10.5px] font-bold text-brand-ink">
                {shopMessages.cart.giftBadge}
              </span>
              <span className="text-muted">
                {shopMessages.cart.giftSubtitle(summary.shakerGiftCount)}
              </span>
            </div>
            <div className="text-right text-xs">
              <strong className="block text-sm font-extrabold text-good">
                0đ
              </strong>
              <s className="text-muted">
                {formatVnd(SHAKER_GIFT.worthPrice * summary.shakerGiftCount)}
              </s>
            </div>
          </div>
        )}
      </section>

      {upsellProduct !== undefined && !hasUpsellInCart && (
        <section className="mx-3.5 mt-3 flex items-center gap-3 rounded-2xl bg-card p-3 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <div className="h-13 w-13 shrink-0 overflow-hidden rounded-xl bg-white p-0.5 ring-1 ring-line">
            {upsellProduct.images.length > 0 ? (
              <img
                src={upsellProduct.images[0]}
                alt={upsellProduct.name}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            ) : (
              <ProductArtwork
                kind={upsellProduct.artwork}
                accentColor={upsellProduct.accentColor}
              />
            )}
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <span className="block text-[11px] font-semibold text-brand-ink">
              {shopMessages.cart.upsellEyebrow}
            </span>
            <strong className="block truncate text-[13px] text-ink">
              {upsellProduct.name}
            </strong>
            <span className="font-bold text-brand-ink">
              {formatVnd(findSize(upsellProduct).price)}
            </span>{" "}
            {findSize(upsellProduct).compareAtPrice !== undefined && (
              <s className="text-muted">
                {formatVnd(findSize(upsellProduct).compareAtPrice!)}
              </s>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              addItem({
                slug: upsellProduct.slug,
                sizeId: findSize(upsellProduct).id,
                flavor: upsellProduct.flavors[0] ?? "",
                gift: "none",
                productLabel: upsellProduct.shortName,
              })
            }
            className="shrink-0 rounded-lg bg-brand-weak px-3 py-2 text-xs font-bold text-brand-ink active:opacity-80"
          >
            {shopMessages.cart.upsellAdd}
          </button>
        </section>
      )}

      <section className="mx-3.5 mt-3 rounded-2xl bg-card p-3.5 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
        <form onSubmit={handleApplyCoupon} className="flex gap-2">
          <input
            type="text"
            value={couponInput}
            onChange={(event) => setCouponInput(event.target.value)}
            placeholder={shopMessages.cart.couponPlaceholder}
            aria-label={shopMessages.cart.couponPlaceholder}
            className="h-11 flex-1 rounded-xl bg-paper px-3.5 text-base font-semibold uppercase text-ink placeholder:text-[14px] placeholder:font-normal placeholder:normal-case placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
          />
          {cart.appliedCoupon !== null ? (
            <button
              type="button"
              onClick={() => {
                removeCoupon();
                setCouponFeedback(null);
              }}
              className="rounded-xl bg-paper px-3.5 text-xs font-bold text-muted"
            >
              {shopMessages.cart.couponRemove}
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-xl bg-ink px-4 text-xs font-bold text-white active:opacity-85"
            >
              {shopMessages.cart.couponApply}
            </button>
          )}
        </form>
        {couponFeedback !== null && (
          <p className="mt-1.5 text-xs text-brand-ink">{couponFeedback}</p>
        )}
        {cart.appliedCoupon === COUPON_WSGG30.code &&
          !summary.couponApplied && (
            <p className="mt-1.5 text-xs text-muted">
              {shopMessages.cart.couponMinHint}
            </p>
          )}

        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted">{shopMessages.cart.subtotal}</dt>
            <dd className="font-semibold text-ink">
              {formatVnd(summary.subtotal)}
            </dd>
          </div>
          {summary.noGiftSavings > 0 && (
            <div className="flex justify-between text-good">
              <dt>{shopMessages.cart.noGiftDiscountRow}</dt>
              <dd className="font-semibold">
                -{formatVnd(summary.noGiftSavings)}
              </dd>
            </div>
          )}
          {summary.couponSavings > 0 && (
            <div className="flex justify-between text-good">
              <dt>{shopMessages.cart.couponDiscountRow(COUPON_WSGG30.code)}</dt>
              <dd className="font-semibold">
                -{formatVnd(summary.couponSavings)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted">{shopMessages.cart.shippingFee}</dt>
            <dd
              className={`font-semibold ${
                summary.hasFreeShipping ? "text-good" : "text-amber-800"
              }`}
            >
              {summary.hasFreeShipping
                ? shopMessages.cart.shippingFree
                : shopMessages.cart.shippingConfirm}
            </dd>
          </div>
        </dl>
      </section>
    </ShopShell>
  );
}
