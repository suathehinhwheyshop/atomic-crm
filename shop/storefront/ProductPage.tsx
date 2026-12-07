import {
  ArrowLeft,
  Gift,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { ZALO_OA_ID, zaloOaChatUrl } from "../config";
import {
  BRANCHES,
  COUPON_WSGG30,
  SHAKER_GIFT,
  findProduct,
  type GiftOption,
} from "./catalog";
import {
  discountPercent,
  formatVnd,
  pricePerServing,
  servingSavingsPercent,
} from "./format";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cart, summary, addItem, saveWsgg30 } = useShop();
  const product = findProduct(slug ?? "");

  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    () => product?.sizes[product.sizes.length - 1]?.id ?? "",
  );
  const [selectedFlavor, setSelectedFlavor] = useState<string>(
    () => product?.flavors[0] ?? "",
  );
  const [giftChoice, setGiftChoice] = useState<GiftOption>(() =>
    product?.hasShakerGift ? "shaker" : "none",
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  if (product === undefined) {
    return (
      <ShopShell>
        <div className="p-6 text-center">
          <p className="text-sm text-muted">{shopMessages.product.notFound}</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white"
          >
            {shopMessages.product.backToShop}
          </Link>
        </div>
      </ShopShell>
    );
  }

  const activeSize =
    product.sizes.find((size) => size.id === selectedSizeId) ??
    product.sizes[product.sizes.length - 1];
  const baseSize = product.sizes[0];
  const offPct = discountPercent(activeSize.price, activeSize.compareAtPrice);
  const perServing = pricePerServing(activeSize.price, activeSize.servings);
  const isCouponSaved = cart.savedCoupon === COUPON_WSGG30.code;
  const canUseWsgg30 = activeSize.price >= COUPON_WSGG30.minSubtotal;
  const branchCities = BRANCHES.filter((branch) =>
    product.availableBranches.includes(branch.id),
  )
    .map((branch) => branch.city)
    .join(" · ");

  const effectiveGift: GiftOption = product.hasShakerGift ? giftChoice : "none";

  const handleAddToCart = () => {
    addItem({
      slug: product.slug,
      sizeId: activeSize.id,
      flavor: selectedFlavor || product.flavors[0] || "",
      gift: effectiveGift,
      productLabel: product.shortName,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/gio-hang");
  };

  const oaChatHref = ZALO_OA_ID ? zaloOaChatUrl(ZALO_OA_ID) : "/don-hang";

  const stickyBar = (
    <div className="flex items-center gap-2 border-t border-line bg-card/98 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      <a
        href={oaChatHref}
        className="flex flex-col items-center justify-center px-2.5 text-[11px] font-semibold text-muted active:opacity-75"
      >
        <MessageCircle className="h-5 w-5 text-ink" />
        <span>{shopMessages.product.chatConsult}</span>
      </a>
      <button
        type="button"
        onClick={handleAddToCart}
        className="flex-1 rounded-xl border border-brand bg-brand-weak py-3 text-xs font-bold text-brand-ink active:opacity-80"
      >
        {shopMessages.product.addToCart}
      </button>
      <button
        type="button"
        onClick={handleBuyNow}
        className="flex-1 rounded-xl bg-brand py-2 text-center text-xs font-extrabold text-white active:opacity-85"
      >
        <span className="block">{shopMessages.product.buyNow}</span>
        <small className="block text-[11px] font-semibold opacity-95">
          {formatVnd(activeSize.price)}
        </small>
      </button>
    </div>
  );

  return (
    <ShopShell
      showBottomTabs={false}
      showMiniCart={false}
      stickyBottom={stickyBar}
    >
      <header className="sticky top-0 z-20 flex items-center justify-between bg-card/96 px-2 py-2 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xs">
        <button
          type="button"
          onClick={handleBack}
          aria-label={shopMessages.backButtonLabel}
          className="grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <span className="truncate px-2 text-sm font-bold text-ink">
          {product.shortName}
        </span>

        <Link
          to="/gio-hang"
          aria-label={shopMessages.cartButtonLabel}
          className="relative grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
        >
          <ShoppingBag className="h-5 w-5" />
          {summary.totalItems > 0 && (
            <span className="absolute top-1 right-0.5 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white ring-2 ring-card">
              {summary.totalItems}
            </span>
          )}
        </Link>
      </header>

      <div className="bg-card px-4 pt-3 pb-4">
        {product.images.length > 0 ? (
          <div>
            <div className="relative mx-auto aspect-square max-h-72 overflow-hidden rounded-2xl bg-white">
              <img
                src={product.images[activeImageIdx] ?? product.images[0]}
                alt={product.name}
                className="h-full w-full object-contain p-2"
              />
              {product.images.length > 1 && (
                <span className="absolute right-2 bottom-2 rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {Math.min(activeImageIdx + 1, product.images.length)}/
                  {product.images.length}
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="no-scrollbar mt-2.5 flex justify-center gap-2 overflow-x-auto">
                {product.images.map((imgSrc, idx) => (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`${product.shortName} ${idx + 1}`}
                    className={`h-13 w-13 shrink-0 overflow-hidden rounded-lg border-2 bg-white p-0.5 ${
                      idx === activeImageIdx
                        ? "border-brand"
                        : "border-line opacity-70"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto aspect-square max-h-60 overflow-hidden rounded-2xl">
            <ProductArtwork
              kind={product.artwork}
              accentColor={product.accentColor}
              label={product.name}
            />
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-good-weak px-2.5 py-0.5 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.product.authenticBadge}
          </span>
          <span className="rounded-full bg-paper px-2.5 py-0.5 font-medium text-muted">
            {product.brand}
          </span>
        </div>

        <h1 className="mt-2 text-[17px] leading-snug font-extrabold text-ink">
          {product.name}
        </h1>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <strong className="text-2xl font-extrabold tracking-tight text-brand-ink">
            {formatVnd(activeSize.price)}
          </strong>
          {activeSize.compareAtPrice !== undefined && (
            <s className="text-sm text-muted">
              {formatVnd(activeSize.compareAtPrice)}
            </s>
          )}
          {offPct !== null && (
            <span className="rounded-md bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white">
              -{offPct}%
            </span>
          )}
        </div>

        {perServing !== null && (
          <p className="mt-1 text-xs text-muted">
            {shopMessages.product.perServingLine(
              formatVnd(perServing),
              product.proteinPerServing,
            )}
          </p>
        )}

        {canUseWsgg30 && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-weak px-3 py-2 text-xs">
            <span className="font-semibold text-ink">
              {shopMessages.product.priceAfterCoupon(
                COUPON_WSGG30.code,
                formatVnd(activeSize.price - COUPON_WSGG30.discount),
              )}
            </span>
            <button
              type="button"
              onClick={saveWsgg30}
              disabled={isCouponSaved}
              className="rounded-full bg-brand px-3 py-1 text-[11px] font-bold text-white disabled:bg-good"
            >
              {isCouponSaved
                ? shopMessages.coupon.savedButton
                : shopMessages.coupon.saveButton}
            </button>
          </div>
        )}

        {product.sizes.length > 1 && (
          <div className="mt-4">
            <div className="text-xs font-bold text-ink">
              {shopMessages.product.sizeHeading}
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {product.sizes.map((size) => {
                const isSelected = size.id === activeSize.id;
                const cheaperPct = servingSavingsPercent(
                  baseSize.price,
                  baseSize.servings,
                  size.price,
                  size.servings,
                );
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSizeId(size.id)}
                    className={`rounded-xl border p-2.5 text-left text-xs ${
                      isSelected
                        ? "border-brand bg-brand-weak/50"
                        : "border-line bg-card"
                    }`}
                  >
                    {cheaperPct !== null && (
                      <span className="mb-1 inline-block rounded-full bg-good-weak px-2 py-0.5 text-[10.5px] font-bold text-good">
                        {shopMessages.product.cheaperBadge(cheaperPct)}
                      </span>
                    )}
                    <strong className="block text-sm text-ink">
                      {size.label}
                    </strong>
                    {size.servings !== undefined && (
                      <span className="text-muted">
                        {shopMessages.product.servingsCount(size.servings)}
                      </span>
                    )}
                    <span className="mt-0.5 block font-bold text-brand-ink">
                      {formatVnd(size.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <strong className="text-ink">
              {shopMessages.product.flavorHeading}
            </strong>
            <span className="truncate font-medium text-good">
              {shopMessages.product.stockAvailable(branchCities)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.flavors.map((flavor) => {
              const isSelected = flavor === selectedFlavor;
              return (
                <button
                  key={flavor}
                  type="button"
                  onClick={() => setSelectedFlavor(flavor)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    isSelected
                      ? "border-brand bg-brand-weak text-brand-ink"
                      : "border-line bg-card text-ink"
                  }`}
                >
                  {flavor}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {product.hasShakerGift && (
        <section className="mx-3.5 mt-3 rounded-2xl bg-card p-3.5 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
            <Gift className="h-4 w-4 text-brand-ink" />
            {shopMessages.product.giftHeading}
          </h2>

          <div className="mt-2.5 space-y-2">
            <button
              type="button"
              onClick={() => setGiftChoice("shaker")}
              className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left text-xs ${
                giftChoice === "shaker"
                  ? "border-brand bg-brand-weak/45"
                  : "border-line"
              }`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                  giftChoice === "shaker" ? "border-brand" : "border-muted/40"
                }`}
              >
                {giftChoice === "shaker" && (
                  <span className="h-2 w-2 rounded-full bg-brand" />
                )}
              </span>
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                <ProductArtwork kind={SHAKER_GIFT.artwork} />
              </div>
              <div className="flex-1">
                <strong className="block text-[13px] text-ink">
                  {SHAKER_GIFT.name}
                </strong>
                <span className="text-muted">
                  {shopMessages.product.giftShakerSub}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setGiftChoice("discount30k")}
              className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left text-xs ${
                giftChoice === "discount30k"
                  ? "border-brand bg-brand-weak/45"
                  : "border-line"
              }`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                  giftChoice === "discount30k"
                    ? "border-brand"
                    : "border-muted/40"
                }`}
              >
                {giftChoice === "discount30k" && (
                  <span className="h-2 w-2 rounded-full bg-brand" />
                )}
              </span>
              <div className="flex-1">
                <strong className="block text-[13px] text-ink">
                  {shopMessages.product.giftDiscountTitle}
                </strong>
                <span className="text-muted">
                  {shopMessages.product.giftDiscountSub}
                </span>
              </div>
            </button>
          </div>
        </section>
      )}

      {product.labelFacts.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl bg-card p-3.5 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.labelFactsHeading}
          </h2>
          <dl className="mt-2 divide-y divide-line text-xs">
            {product.labelFacts.map((fact) => (
              <div
                key={fact.label}
                className="grid grid-cols-[8.5rem_1fr] gap-2 py-2"
              >
                <dt className="text-muted">{fact.label}</dt>
                <dd className="font-medium text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mx-3.5 mt-3 rounded-2xl bg-card p-3.5 text-xs leading-relaxed shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
        <h2 className="text-sm font-extrabold text-ink">
          {shopMessages.product.descriptionHeading}
        </h2>
        <p className="mt-1.5 text-ink">{product.summary}</p>
      </section>
    </ShopShell>
  );
}
