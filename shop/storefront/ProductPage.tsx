import {
  ArrowLeft,
  Coins,
  Crown,
  Gift,
  MessageCircle,
  ShoppingBag,
  Star,
  X,
  ZoomIn,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { ZALO_OA_ID, zaloOaChatUrl } from "../config";
import {
  COUPON_WSGG30,
  findProduct,
  isClearanceProduct,
  isFlavorOutOfStock,
  isFlavorPreorder,
} from "./catalog";
import {
  discountPercent,
  formatVnd,
  pricePerServing,
  servingSavingsPercent,
} from "./format";
import { computeEarnedPoints, computeVipPrice } from "./loyalty";
import { VipStrip } from "./LoyaltyWidgets";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ProductDetailsSection } from "./ProductDetailsSection";
import { ShopShell } from "./ShopShell";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cart, summary, addItem, saveWsgg30 } = useShop();
  const { loyalty, openVipSheet } = useLoyalty();
  const product = findProduct(slug ?? "");
  const galleryRef = useRef<HTMLDivElement>(null);
  const flavorSectionRef = useRef<HTMLDivElement>(null);

  const inStockFlavors = (product?.flavors ?? []).filter(
    (flavor) => product !== undefined && !isFlavorOutOfStock(product, flavor),
  );

  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    () => product?.sizes[product.sizes.length - 1]?.id ?? "",
  );
  const [selectedFlavor, setSelectedFlavor] = useState<string>(() =>
    inStockFlavors.length === 1 ? inStockFlavors[0] : "",
  );
  const [giftChoice, setGiftChoice] = useState<string>(
    () => product?.gifts[0]?.id ?? "none",
  );
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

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
  const isClearance = isClearanceProduct(product);
  const vipUnitPrice = computeVipPrice(
    activeSize.price,
    isClearance,
    activeSize.vipPrice,
  );
  const showVipPrice =
    loyalty.isVip && !isClearance && vipUnitPrice < activeSize.price;
  const displayPrice = showVipPrice ? vipUnitPrice : activeSize.price;
  const rawStrikePrice = showVipPrice
    ? activeSize.price
    : activeSize.compareAtPrice;
  const strikePrice =
    rawStrikePrice !== undefined && rawStrikePrice > displayPrice
      ? rawStrikePrice
      : undefined;
  const vipSaved = Math.max(0, activeSize.price - displayPrice);
  const estEarn = isClearance ? 0 : computeEarnedPoints(displayPrice);
  const offPct = discountPercent(
    displayPrice,
    activeSize.compareAtPrice !== undefined &&
      activeSize.compareAtPrice > displayPrice
      ? activeSize.compareAtPrice
      : strikePrice,
  );
  const perServing = pricePerServing(displayPrice, activeSize.servings);
  const isCouponSaved = cart.savedCoupon === COUPON_WSGG30.code;
  const canUseWsgg30 = displayPrice >= COUPON_WSGG30.minSubtotal;
  const activeFlavor =
    inStockFlavors.length === 1 ? inStockFlavors[0] : selectedFlavor;
  const needsFlavorChoice =
    product.flavors.length > 0 && inStockFlavors.length > 1;
  const allFlavorsOutOfStock =
    product.flavors.length > 0 && inStockFlavors.length === 0;
  const isPreorder = isFlavorPreorder(
    product,
    activeFlavor || product.flavors[0] || "",
  );
  const effectiveGift =
    product.gifts.length > 0
      ? (product.gifts.find((g) => g.id === giftChoice)?.id ??
        product.gifts[0].id)
      : "none";

  const hasRating =
    product.ratingAvg !== undefined && (product.ratingCount ?? 0) > 0;
  const hasSold = product.soldCount > 0;

  const scrollToImage = (idx: number) => {
    setActiveImageIdx(idx);
    const el = galleryRef.current;
    if (el !== null) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (el === null || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeImageIdx) {
      setActiveImageIdx(
        Math.max(0, Math.min(product.images.length - 1, nextIdx)),
      );
    }
  };

  const validateOptions = (): boolean => {
    if (allFlavorsOutOfStock) {
      setSelectionError("Sản phẩm hiện đã hết tất cả hương vị.");
      return false;
    }
    if (needsFlavorChoice && !selectedFlavor) {
      setSelectionError("Vui lòng chọn hương vị trước khi thêm vào giỏ.");
      flavorSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return false;
    }
    setSelectionError(null);
    return true;
  };

  const handleAddToCart = (): boolean => {
    if (!validateOptions()) return false;
    addItem({
      slug: product.slug,
      sizeId: activeSize.id,
      flavor: activeFlavor,
      gift: effectiveGift,
      productLabel: product.shortName,
    });
    return true;
  };

  const handleBuyNow = () => {
    if (!handleAddToCart()) return;
    navigate("/gio-hang");
  };

  const oaChatHref = ZALO_OA_ID ? zaloOaChatUrl(ZALO_OA_ID) : "/don-hang";

  const stickyBar = (
    <div className="border-t border-line bg-card/98 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      {selectionError && (
        <p
          role="alert"
          className="mb-2 rounded-lg bg-brand-weak px-2.5 py-1.5 text-center text-xs font-semibold text-brand-ink"
        >
          {selectionError}
        </p>
      )}
      <div className="flex items-center gap-2">
        <a
          href={oaChatHref}
          aria-label={shopMessages.product.chatConsult}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line text-ink active:bg-paper"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.85} />
        </a>
        <button
          type="button"
          onClick={handleAddToCart}
          className="h-11 flex-1 rounded-xl border-[1.5px] border-ink text-xs font-bold text-ink active:opacity-80"
        >
          {shopMessages.product.addToCart}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="h-11 flex-[1.25] rounded-xl bg-brand text-xs font-bold text-white active:opacity-85"
        >
          {isPreorder
            ? shopMessages.product.preorderCta
            : shopMessages.product.buyNow}{" "}
          · {formatVnd(displayPrice)}
        </button>
      </div>
    </div>
  );

  return (
    <ShopShell
      showBottomTabs={false}
      showMiniCart={false}
      stickyBottom={stickyBar}
    >
      {/* Full-bleed swipeable gallery with floating back + cart controls */}
      <div className="relative border-b border-line/60 bg-white">
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            aria-label={shopMessages.backButtonLabel}
            className="pointer-events-auto grid h-9.5 w-9.5 place-items-center rounded-full bg-card/92 text-ink shadow-sm backdrop-blur-xs active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <Link
            to="/gio-hang"
            aria-label={shopMessages.cartButtonLabel}
            className="pointer-events-auto relative grid h-9.5 w-9.5 place-items-center rounded-full bg-card/92 text-ink shadow-sm backdrop-blur-xs active:scale-95"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.85} />
            {summary.totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10px] leading-4.5 font-bold text-white ring-2 ring-card">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        {product.images.length > 0 ? (
          <>
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
            >
              {product.images.map((imgSrc, idx) => (
                <button
                  key={imgSrc}
                  type="button"
                  onClick={() => setZoomedImage(imgSrc)}
                  className="flex h-72 w-full shrink-0 snap-center items-center justify-center bg-white p-5"
                  aria-label={`Phóng to ảnh ${idx + 1}`}
                >
                  <img
                    src={imgSrc}
                    alt={`${product.name} ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setZoomedImage(
                  product.images[activeImageIdx] ?? product.images[0],
                )
              }
              className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-card/92 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              Phóng to
            </button>

            {product.images.length > 1 && (
              <span className="absolute right-3 bottom-3 z-10 rounded-full bg-ink/72 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {activeImageIdx + 1} / {product.images.length}
              </span>
            )}
          </>
        ) : (
          <div className="mx-auto aspect-square max-h-72 p-6">
            <ProductArtwork
              kind={product.artwork}
              accentColor={product.accentColor}
              label={product.name}
            />
          </div>
        )}
      </div>

      {/* Thumbnails + Primary product info */}
      <div className="bg-card px-4 pt-3 pb-4">
        {product.images.length > 1 && (
          <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
            {product.images.map((imgSrc, idx) => (
              <button
                key={imgSrc}
                type="button"
                onClick={() => scrollToImage(idx)}
                aria-label={`${product.shortName} ${idx + 1}`}
                className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white p-1 ${
                  idx === activeImageIdx
                    ? "ring-2 ring-ink"
                    : "ring-1 ring-line opacity-70"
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

        {!isClearance && (
          <div className="mb-3">
            {showVipPrice ? (
              <button
                type="button"
                onClick={openVipSheet}
                className="vip-strip flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs text-white active:opacity-90"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                  <Crown className="vip-gold-text h-3.5 w-3.5 shrink-0" />
                  <strong className="vip-gold-text shrink-0">
                    Thành viên VIP
                  </strong>
                  {vipSaved > 0 && (
                    <span className="truncate text-white/80">
                      · Giảm thêm {formatVnd(vipSaved)}
                    </span>
                  )}
                </span>
                <span className="shrink-0 rounded-full border border-[#f3d794]/35 bg-white/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#f3d794]">
                  {loyalty.vipPhone}
                </span>
              </button>
            ) : (
              <VipStrip compact />
            )}
          </div>
        )}

        {showVipPrice ? (
          <div className="vip-price-card rounded-2xl px-4 py-3 text-white">
            <div className="flex flex-wrap items-baseline gap-2">
              <strong className="vip-gold-text text-2xl font-extrabold tracking-tight tabular-nums">
                {formatVnd(displayPrice)}
              </strong>
              {strikePrice !== undefined && (
                <s className="text-sm text-white/55 tabular-nums">
                  {formatVnd(strikePrice)}
                </s>
              )}
              <span className="vip-btn-gold rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide">
                GIÁ VIP
              </span>
              {offPct !== null && (
                <span className="rounded-md bg-white/12 px-1.5 py-0.5 text-xs font-bold text-white">
                  -{offPct}%
                </span>
              )}
            </div>
            {vipSaved > 0 && (
              <p className="mt-1 text-[11.5px] font-medium text-white/80">
                Ưu đãi thành viên VIP: tiết kiệm{" "}
                <strong className="vip-gold-text">{formatVnd(vipSaved)}</strong>{" "}
                so với giá thường
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-baseline gap-2">
            <strong className="text-2xl font-extrabold tracking-tight text-brand tabular-nums">
              {formatVnd(displayPrice)}
            </strong>
            {strikePrice !== undefined && (
              <s className="text-sm text-muted tabular-nums">
                {formatVnd(strikePrice)}
              </s>
            )}
            {offPct !== null && (
              <span className="rounded-md bg-paper px-1.5 py-0.5 text-xs font-bold text-ink">
                -{offPct}%
              </span>
            )}
          </div>
        )}

        {estEarn > 0 && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-good-weak px-2.5 py-1 text-[11.5px] font-semibold text-good">
            <Coins className="h-3.5 w-3.5 shrink-0" />
            <span>
              Tích +{formatVnd(estEarn)} điểm (1%) khi hoàn tất · Đổi tối đa 10%
            </span>
          </div>
        )}

        <h1 className="mt-1.5 text-[17px] leading-snug font-bold text-ink">
          {product.name}
        </h1>

        {(hasRating || hasSold) && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            {hasRating && (
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {product.ratingAvg!.toFixed(1)} ({product.ratingCount})
              </span>
            )}
            {hasRating && hasSold && <span aria-hidden="true">·</span>}
            {hasSold && (
              <span>{shopMessages.card.sold(product.soldCount)}</span>
            )}
          </p>
        )}

        {isPreorder && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
            <span>{shopMessages.product.preorderBadge}</span>
            <span className="font-medium text-ink">
              · {shopMessages.product.preorderNote}
            </span>
          </div>
        )}

        {perServing !== null && (
          <p className="mt-1.5 text-xs text-muted">
            {shopMessages.product.perServingLine(
              formatVnd(perServing),
              product.proteinPerServing,
            )}
          </p>
        )}

        {canUseWsgg30 && (
          <div
            className={`mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
              showVipPrice ? "border border-line bg-paper" : "bg-brand-weak"
            }`}
          >
            <span className="font-medium text-ink">
              {shopMessages.product.priceAfterCoupon(
                COUPON_WSGG30.code,
                formatVnd(displayPrice - COUPON_WSGG30.discount),
              )}
            </span>
            <button
              type="button"
              onClick={saveWsgg30}
              disabled={isCouponSaved}
              className="rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-white disabled:bg-good"
            >
              {isCouponSaved
                ? shopMessages.coupon.savedButton
                : shopMessages.coupon.saveButton}
            </button>
          </div>
        )}

        {product.sizes.length > 1 && (
          <div className="mt-4 border-t border-line pt-3.5">
            <div className="text-xs font-bold text-ink">
              {shopMessages.product.sizeHeading}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const isSelected = size.id === activeSize.id;
                const sizeVipPrice = computeVipPrice(
                  size.price,
                  isClearance,
                  size.vipPrice,
                );
                const sizeShowVip =
                  loyalty.isVip && !isClearance && sizeVipPrice < size.price;
                const sizeDisplayPrice = sizeShowVip
                  ? sizeVipPrice
                  : size.price;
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
                    className={`min-w-[8.25rem] flex-1 rounded-xl border px-3 py-2 text-left text-xs ${
                      isSelected
                        ? "border-ink bg-paper/70"
                        : "border-line bg-card"
                    }`}
                  >
                    {cheaperPct !== null && (
                      <span className="mb-1 inline-block rounded-md bg-good-weak px-1.5 py-0.5 text-[10.5px] font-bold text-good">
                        {shopMessages.product.cheaperBadge(cheaperPct)}
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <strong className="text-[13px] text-ink">
                        {size.label}
                      </strong>
                      <span
                        className={`font-bold tabular-nums ${
                          showVipPrice
                            ? "vip-price-pill rounded-md px-1.5 py-0.5 text-[11.5px]"
                            : "text-brand"
                        }`}
                      >
                        {formatVnd(sizeDisplayPrice)}
                      </span>
                    </div>
                    {size.servings !== undefined && (
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {shopMessages.product.servingsCount(size.servings)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {product.flavors.length > 0 && (
          <div
            ref={flavorSectionRef}
            className="mt-4 border-t border-line pt-3.5"
          >
            <div className="flex items-center justify-between">
              <strong className="block text-xs text-ink">
                {shopMessages.product.flavorHeading}
              </strong>
              {needsFlavorChoice && !selectedFlavor && (
                <span className="text-[11px] font-semibold text-brand-ink">
                  Vui lòng chọn vị
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.flavors.map((flavor) => {
                const isOos = isFlavorOutOfStock(product, flavor);
                const isSelected = !isOos && flavor === activeFlavor;
                const flavorPreorder =
                  !isOos &&
                  product.status === "mixed" &&
                  product.preorderFlavors.includes(flavor);
                return (
                  <button
                    key={flavor}
                    type="button"
                    disabled={isOos}
                    onClick={() => {
                      setSelectedFlavor(flavor);
                      setSelectionError(null);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isOos
                        ? "cursor-not-allowed border-line/60 bg-paper text-muted/60 line-through"
                        : isSelected
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-card text-ink"
                    }`}
                  >
                    {flavor}
                    {isOos && " (Hết hàng)"}
                    {flavorPreorder &&
                      ` (${shopMessages.product.preorderBadge})`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {product.gifts.length > 0 && (
          <div className="mt-4 border-t border-line pt-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <Gift className="h-4 w-4 text-brand" />
                {product.gifts.length > 1
                  ? `${shopMessages.product.giftHeading} (chọn 1)`
                  : "Ưu đãi kèm theo"}
              </h2>
            </div>
            <div
              role="radiogroup"
              aria-label={shopMessages.product.giftHeading}
              className={`mt-2 grid gap-2 text-xs ${
                product.gifts.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {product.gifts.map((gift) => {
                const isSelected = effectiveGift === gift.id;
                return (
                  <button
                    key={gift.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setGiftChoice(gift.id);
                      setSelectionError(null);
                    }}
                    className={`rounded-xl border p-2.5 text-left ${
                      isSelected
                        ? "border-brand bg-brand-weak/55"
                        : "border-line bg-card"
                    }`}
                  >
                    <strong
                      className={`block text-[12.5px] ${
                        isSelected ? "text-brand-ink" : "text-ink"
                      }`}
                    >
                      {gift.name}
                    </strong>
                    <span
                      className={
                        gift.type === "giam_tien"
                          ? "text-[11px] font-semibold text-good"
                          : "text-[11px] text-muted"
                      }
                    >
                      {gift.type === "tang_qua"
                        ? `Trị giá ${formatVnd(gift.value)}`
                        : `Giảm ${formatVnd(gift.value)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ProductDetailsSection product={product} />

      {/* Fullscreen Image Lightbox */}
      {zoomedImage !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Phóng to ảnh sản phẩm"
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/92 p-4"
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            aria-label="Đóng ảnh phóng to"
            className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-card text-ink"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomedImage}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85dvh] max-w-full rounded-xl bg-white object-contain p-2"
          />
        </div>
      )}
    </ShopShell>
  );
}
