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
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  CART_UPSELL_SLUG,
  WEB_VOUCHERS,
  findProduct,
  findSize,
  isClearanceProduct,
} from "./catalog";
import { formatVnd } from "./format";
import {
  computeVipPrice,
  monthKeyOf,
  todayDateKey,
  VIP_MONTHLY_VOUCHER,
} from "./loyalty";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ShopShell } from "./ShopShell";
import { useLoyalty } from "./useLoyalty";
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
    couponSwitchNotice,
  } = useShop();
  const { loyalty, openVipSheet } = useLoyalty();
  const [couponInput, setCouponInput] = useState("");
  const [couponInputError, setCouponInputError] = useState<string | null>(null);
  const currentMonth = monthKeyOf(todayDateKey());
  const vipVoucherUsedThisMonth = loyalty.vipVoucherUsedMonth === currentMonth;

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
  const physicalGiftsWorth = summary.lines.reduce(
    (sum, line) =>
      line.resolvedGift?.type === "tang_qua"
        ? sum + line.resolvedGift.value * line.item.quantity
        : sum,
    0,
  );
  const totalSaved =
    compareSavings +
    summary.vipSavings +
    summary.noGiftSavings +
    summary.couponSavings +
    physicalGiftsWorth;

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
              {line.resolvedGift && (
                <span
                  className={`mt-0.5 block text-[11px] font-semibold ${
                    line.resolvedGift.type === "giam_tien"
                      ? "text-good"
                      : "text-brand-ink"
                  }`}
                >
                  {line.resolvedGift.type === "giam_tien"
                    ? `${line.resolvedGift.name} (-${formatVnd(line.noGiftDiscount)})`
                    : `Quà tặng: ${line.resolvedGift.name} (Trị giá ${formatVnd(line.resolvedGift.value)})`}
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

        {summary.lines.some((l) => l.resolvedGift?.type === "tang_qua") && (
          <div className="space-y-1.5 bg-[#fafafa] px-3.5 py-2.5 text-xs">
            {summary.lines
              .filter((l) => l.resolvedGift?.type === "tang_qua")
              .map((l) => (
                <div
                  key={`gift-${l.item.key}`}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-2 text-ink">
                    <Gift className="h-4 w-4 shrink-0 text-brand" />
                    <span>
                      <strong>{l.resolvedGift?.name}</strong>{" "}
                      <span className="text-muted">× {l.item.quantity}</span>
                    </span>
                  </span>
                  <span className="shrink-0">
                    <strong className="text-good">0đ</strong>{" "}
                    <span className="text-[11px] text-muted">
                      (Trị giá{" "}
                      {formatVnd(
                        (l.resolvedGift?.value ?? 0) * l.item.quantity,
                      )}
                      )
                    </span>
                  </span>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Single-voucher selector & input */}
      <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-ink">
            Mã giảm giá (chọn 1 mã)
          </div>
          {cart.appliedCoupon && (
            <button
              type="button"
              onClick={removeCoupon}
              className="text-[11px] font-semibold text-muted underline"
            >
              Bỏ mã
            </button>
          )}
        </div>

        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            const code = couponInput.trim().toUpperCase();
            if (!code) return;
            const res = applyCouponCode(code);
            if (!res.ok) {
              setCouponInputError("Mã giảm giá không hợp lệ.");
            } else {
              setCouponInputError(null);
              setCouponInput("");
            }
          }}
          className="mt-2 flex gap-2"
        >
          <input
            type="text"
            value={couponInput}
            onChange={(event) => {
              setCouponInput(event.target.value);
              setCouponInputError(null);
            }}
            placeholder="Nhập mã (WSGG30, CHAOBAN30...)"
            aria-label="Nhập mã giảm giá"
            className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink uppercase placeholder:normal-case"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-white active:opacity-85"
          >
            Áp dụng
          </button>
        </form>

        {couponInputError && (
          <p className="mt-1.5 text-[11px] font-semibold text-brand-ink">
            {couponInputError}
          </p>
        )}
        {couponSwitchNotice && (
          <p
            role="status"
            className="mt-1.5 rounded-lg bg-brand-weak px-2.5 py-1.5 text-[11px] font-semibold text-brand-ink"
          >
            {couponSwitchNotice}
          </p>
        )}
        {summary.couponMessage && (
          <p className="mt-1.5 text-[11px] font-semibold text-brand-ink">
            {summary.couponMessage}
          </p>
        )}

        <div className="mt-2.5 space-y-1.5">
          {loyalty.isVip && (
            <div className="vip-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs text-white">
              <div className="min-w-0">
                <strong className="vip-gold-text block">
                  Voucher VIP · Giảm {formatVnd(VIP_MONTHLY_VOUCHER.discount)}
                </strong>
                <span className="text-[11px] text-white/75">
                  Đơn từ {formatVnd(VIP_MONTHLY_VOUCHER.minSubtotal)} · 1
                  lần/tháng
                </span>
              </div>
              {vipVoucherUsedThisMonth ? (
                <span className="shrink-0 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-semibold text-white/80">
                  Đã dùng tháng này
                </span>
              ) : cart.appliedCoupon === VIP_MONTHLY_VOUCHER.code &&
                summary.couponApplied ? (
                <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#ffe8a3]">
                  <Check className="h-3.5 w-3.5" />
                  Đã áp
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => applyCouponCode(VIP_MONTHLY_VOUCHER.code)}
                  className="vip-btn-gold shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold"
                >
                  Dùng VIP100
                </button>
              )}
            </div>
          )}

          {WEB_VOUCHERS.map((voucher) => {
            const isSelected = cart.appliedCoupon === voucher.code;
            const isApplied =
              summary.couponApplied &&
              summary.appliedCouponCode === voucher.code;
            const desc =
              voucher.type === "percent"
                ? `Giảm ${voucher.value}% (tối đa ${formatVnd(voucher.maxDiscount)})`
                : `Giảm ${formatVnd(voucher.value)}`;
            const cond =
              voucher.minSubtotal > 0
                ? `Đơn từ ${formatVnd(voucher.minSubtotal)}`
                : "Áp dụng SP Code Age";
            return (
              <button
                key={voucher.code}
                type="button"
                onClick={() =>
                  isSelected ? removeCoupon() : applyCouponCode(voucher.code)
                }
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  isApplied ? "border-ink bg-paper/60" : "border-line bg-card"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <strong className="text-ink">{voucher.code}</strong>{" "}
                  <span className="text-muted">· {desc}</span>
                  <span className="block text-[10.5px] text-muted">
                    {cond}
                    {voucher.onePerCustomer ? " · 1 lần/khách" : ""}
                  </span>
                </div>
                {isApplied ? (
                  <span className="inline-flex shrink-0 items-center gap-1 font-bold text-good">
                    <Check className="h-3.5 w-3.5" />
                    Đã áp
                  </span>
                ) : (
                  <span className="shrink-0 rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-white">
                    Áp dụng
                  </span>
                )}
              </button>
            );
          })}
        </div>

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
          {summary.couponSavings > 0 && summary.appliedCouponCode && (
            <div className="flex justify-between text-good">
              <dt>
                {shopMessages.cart.couponDiscountRow(summary.appliedCouponCode)}
              </dt>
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
            computeVipPrice(
              findSize(upsellProduct).price,
              false,
              findSize(upsellProduct).vipPrice,
            ) < findSize(upsellProduct).price ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="vip-price-pill rounded-md px-1.5 py-0.5 text-[11.5px] font-extrabold tabular-nums">
                  {formatVnd(
                    computeVipPrice(
                      findSize(upsellProduct).price,
                      false,
                      findSize(upsellProduct).vipPrice,
                    ),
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
