import {
  ArrowLeft,
  Check,
  Crown,
  Gift,
  Minus,
  Plus,
  Trash2,
  Truck,
} from "lucide-react";
import { Link, useNavigate } from "react-router";

import {
  CART_UPSELL_SLUG,
  COUPON_WSGG30,
  SHAKER_GIFT,
  findProduct,
  findSize,
  isClearanceProduct,
} from "./catalog";
import { formatVnd } from "./format";
import { computeVipPrice } from "./loyalty";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ShopShell } from "./ShopShell";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

export function CartPage() {
  const navigate = useNavigate();
  const { cart, summary, addItem, updateQuantity, saveWsgg30, removeCoupon } =
    useShop();
  const { loyalty, openVipSheet } = useLoyalty();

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

  if (summary.lines.length === 0) {
    return (
      <ShopShell showMiniCart={false}>
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-card px-2 py-2.5">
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

        <div className="mx-3.5 mt-6 rounded-2xl border border-line bg-card p-6 text-center">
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

  const compareSavings = summary.lines.reduce((sum, line) => {
    const compare = line.size.compareAtPrice;
    if (compare === undefined || compare <= line.size.price) return sum;
    return sum + (compare - line.size.price) * line.item.quantity;
  }, 0);
  const totalSaved =
    compareSavings +
    summary.vipSavings +
    summary.noGiftSavings +
    summary.couponSavings +
    summary.shakerGiftCount * SHAKER_GIFT.worthPrice;

  const isWsgg30Selected = cart.appliedCoupon === COUPON_WSGG30.code;
  const meetsCouponMin =
    summary.subtotal - summary.noGiftSavings >= COUPON_WSGG30.minSubtotal;

  const stickyCheckout = (
    <div className="flex items-center justify-between border-t border-line bg-card/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      <div>
        <strong className="block text-lg leading-tight font-extrabold text-brand">
          {formatVnd(summary.total)}
        </strong>
        {totalSaved > 0 ? (
          <span className="text-[11px] font-semibold text-good">
            Tiết kiệm {formatVnd(totalSaved)}
          </span>
        ) : (
          <span className="text-xs text-muted">{shopMessages.cart.total}</span>
        )}
      </div>
      <Link
        to="/dat-hang"
        className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white active:opacity-85"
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
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-card px-2 py-2.5">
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

      <div className="flex items-center gap-2 bg-good-weak px-4 py-2 text-xs font-semibold text-good">
        <Truck className="h-4 w-4 shrink-0" />
        <span>{shopMessages.cart.freeshipBanner}</span>
      </div>

      {loyalty.isVip && summary.vipSavings > 0 && (
        <button
          type="button"
          onClick={openVipSheet}
          className="vip-strip mx-3.5 mt-3 flex w-[calc(100%-1.75rem)] items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs text-white active:opacity-90"
        >
          <span className="inline-flex items-center gap-1.5">
            <Crown className="vip-gold-text h-3.5 w-3.5 shrink-0" />
            <span>
              <strong className="vip-gold-text">Giá VIP đang áp dụng</strong> ·
              Tiết kiệm {formatVnd(summary.vipSavings)}
            </span>
          </span>
          <span className="text-[11px] font-semibold text-[#f3d794]">
            {loyalty.vipPhone}
          </span>
        </button>
      )}

      <section className="mx-3.5 mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {summary.lines.map((line) => (
          <div key={line.item.key} className="flex items-start gap-3 p-3.5">
            <Link
              to={`/san-pham/${line.product.slug}`}
              className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line/60 bg-white p-1.5"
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
                {line.product.shortName}
                {line.size.label !== "Tiêu chuẩn"
                  ? ` (${line.size.label})`
                  : ""}
              </Link>
              {line.item.flavor.trim() !== "" && (
                <span className="text-muted">{line.item.flavor}</span>
              )}
              {line.noGiftDiscount > 0 && (
                <span className="mt-0.5 block text-[11px] font-semibold text-good">
                  {shopMessages.cart.noGiftApplied}
                </span>
              )}

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {line.vipSavings > 0 ? (
                    <>
                      <span className="vip-price-pill inline-flex items-center gap-1 rounded-lg px-2 py-0.5">
                        <strong className="text-[13px] font-extrabold tabular-nums">
                          {formatVnd(line.lineTotal - line.noGiftDiscount)}
                        </strong>
                        <span className="rounded bg-[#ffd86b]/20 px-1 py-0.5 text-[8.5px] leading-none font-extrabold text-[#ffe8a3]">
                          VIP
                        </span>
                      </span>
                      <s className="text-[11px] text-muted tabular-nums">
                        {formatVnd(line.regularLineTotal)}
                      </s>
                    </>
                  ) : (
                    <strong className="text-sm font-extrabold text-brand tabular-nums">
                      {formatVnd(line.lineTotal - line.noGiftDiscount)}
                    </strong>
                  )}
                </div>

                <div className="inline-flex items-center rounded-full bg-paper px-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(line.item.key, line.item.quantity - 1)
                    }
                    aria-label={`${shopMessages.cart.decreaseQty}: ${line.product.shortName}`}
                    className="grid h-7.5 w-7.5 place-items-center text-ink active:opacity-70"
                  >
                    {line.item.quantity === 1 ? (
                      <Trash2 className="h-3.5 w-3.5 text-muted" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <strong className="min-w-6 text-center text-xs">
                    {line.item.quantity}
                  </strong>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(line.item.key, line.item.quantity + 1)
                    }
                    aria-label={`${shopMessages.cart.increaseQty}: ${line.product.shortName}`}
                    className="grid h-7.5 w-7.5 place-items-center text-ink active:opacity-70"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {summary.shakerGiftCount > 0 && (
          <div className="flex items-center justify-between gap-2 bg-[#fafafa] px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-ink">
              <Gift className="h-4 w-4 shrink-0 text-brand" />
              <span>
                <strong>{SHAKER_GIFT.name}</strong>{" "}
                <span className="text-muted">
                  ({shopMessages.cart.giftSubtitle(summary.shakerGiftCount)})
                </span>
              </span>
            </span>
            <span className="shrink-0">
              <strong className="text-good">0đ</strong>{" "}
              <s className="text-[11px] text-muted">
                {formatVnd(SHAKER_GIFT.worthPrice * summary.shakerGiftCount)}
              </s>
            </span>
          </div>
        )}
      </section>

      {/* One-tap coupon card */}
      <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
        <div className="text-xs font-bold text-ink">Ưu đãi của đơn này</div>
        <button
          type="button"
          onClick={() => (isWsgg30Selected ? removeCoupon() : saveWsgg30())}
          className={`mt-2 flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
            isWsgg30Selected && meetsCouponMin
              ? "border-ink bg-paper/60"
              : "border-line bg-card"
          }`}
        >
          <div>
            <strong className="text-ink">{COUPON_WSGG30.code}</strong>{" "}
            <span className="text-muted">· Giảm 30.000đ</span>
            {!meetsCouponMin && (
              <span className="block text-[11px] text-muted">
                {shopMessages.cart.couponMinHint}
              </span>
            )}
          </div>
          {isWsgg30Selected && meetsCouponMin ? (
            <span className="inline-flex items-center gap-1 font-bold text-good">
              <Check className="h-3.5 w-3.5" />
              Đã áp
            </span>
          ) : (
            <span className="rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-white">
              Áp dụng
            </span>
          )}
        </button>

        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted">{shopMessages.cart.subtotal}</dt>
            <dd className="font-semibold text-ink tabular-nums">
              {formatVnd(
                summary.vipSavings > 0
                  ? summary.regularSubtotal
                  : summary.subtotal,
              )}
            </dd>
          </div>
          {summary.vipSavings > 0 && (
            <div className="flex justify-between font-semibold text-ink">
              <dt className="inline-flex items-center gap-1.5">
                <span className="vip-badge inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold">
                  <Crown className="h-2.5 w-2.5" />
                  VIP
                </span>
                Ưu đãi Giá VIP
              </dt>
              <dd className="text-good tabular-nums">
                -{formatVnd(summary.vipSavings)}
              </dd>
            </div>
          )}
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
            <dd className="font-semibold text-good">
              {shopMessages.cart.shippingFree}
            </dd>
          </div>
        </dl>
      </section>

      {upsellProduct !== undefined && !hasUpsellInCart && (
        <section className="mx-3.5 mt-3 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f7f7f8] p-1">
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
            <span className="block text-[10.5px] font-medium text-muted">
              Thường mua cùng
            </span>
            <strong className="block truncate text-[13px] text-ink">
              {upsellProduct.name}
            </strong>
            {loyalty.isVip &&
            !isClearanceProduct(upsellProduct) &&
            computeVipPrice(findSize(upsellProduct).price, false) <
              findSize(upsellProduct).price ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="vip-price-pill rounded-md px-1.5 py-0.5 text-[11.5px] font-extrabold tabular-nums">
                  {formatVnd(
                    computeVipPrice(findSize(upsellProduct).price, false),
                  )}
                </span>
                <s className="text-[11px] text-muted tabular-nums">
                  {formatVnd(findSize(upsellProduct).price)}
                </s>
              </span>
            ) : (
              <>
                <span className="font-bold text-brand tabular-nums">
                  {formatVnd(findSize(upsellProduct).price)}
                </span>{" "}
                {findSize(upsellProduct).compareAtPrice !== undefined &&
                  findSize(upsellProduct).compareAtPrice! >
                    findSize(upsellProduct).price && (
                    <s className="text-[11px] text-muted tabular-nums">
                      {formatVnd(findSize(upsellProduct).compareAtPrice!)}
                    </s>
                  )}
              </>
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
            className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-ink active:bg-paper"
          >
            {shopMessages.cart.upsellAdd}
          </button>
        </section>
      )}
    </ShopShell>
  );
}
