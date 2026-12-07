import {
  ArrowLeft,
  Gift,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  X,
  ZoomIn,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { ZALO_OA_ID, zaloOaChatUrl } from "../config";
import {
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
import { ProductDetailsSection } from "./ProductDetailsSection";
import { splitProductFacts } from "./productFacts";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cart, summary, addItem, saveWsgg30 } = useShop();
  const product = findProduct(slug ?? "");
  const galleryRef = useRef<HTMLDivElement>(null);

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
  const offPct = discountPercent(activeSize.price, activeSize.compareAtPrice);
  const perServing = pricePerServing(activeSize.price, activeSize.servings);
  const isCouponSaved = cart.savedCoupon === COUPON_WSGG30.code;
  const canUseWsgg30 = activeSize.price >= COUPON_WSGG30.minSubtotal;

  const { servingTitle, highlights, remainingFacts } = splitProductFacts(
    product.labelFacts,
    activeSize.servings,
  );
  const labelImage =
    product.images.length > 1
      ? product.images[product.images.length - 1]
      : undefined;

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

  const effectiveGift: GiftOption = product.hasShakerGift ? giftChoice : "none";
  const isPreorder =
    product.status === "preorder" ||
    (product.status === "mixed" &&
      product.preorderFlavors.includes(selectedFlavor));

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
        · {formatVnd(activeSize.price)}
      </button>
    </div>
  );

  return (
    <ShopShell
      showBottomTabs={false}
      showMiniCart={false}
      stickyBottom={stickyBar}
    >
      {/* Full-bleed swipeable gallery with floating back + cart controls */}
      <div className="relative bg-[#f7f7f8]">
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
                  className="aspect-square max-h-88 w-full shrink-0 snap-center p-4"
                  aria-label={`Phóng to ảnh ${idx + 1}`}
                >
                  <img
                    src={imgSrc}
                    alt={`${product.name} ${idx + 1}`}
                    className="h-full w-full object-contain"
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
                className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f7f7f8] p-1 ${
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

        <div className="flex flex-wrap items-baseline gap-2">
          <strong className="text-2xl font-extrabold tracking-tight text-brand">
            {formatVnd(activeSize.price)}
          </strong>
          {activeSize.compareAtPrice !== undefined && (
            <s className="text-sm text-muted">
              {formatVnd(activeSize.compareAtPrice)}
            </s>
          )}
          {offPct !== null && (
            <span className="rounded-md bg-paper px-1.5 py-0.5 text-xs font-bold text-ink">
              -{offPct}%
            </span>
          )}
        </div>

        <h1 className="mt-1.5 text-[17px] leading-snug font-bold text-ink">
          {product.name}
        </h1>

        {isPreorder && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand-weak px-2.5 py-1 text-xs font-semibold text-brand-ink">
            <span>{shopMessages.product.preorderBadge}</span>
            <span className="font-normal text-ink">
              · {shopMessages.product.preorderNote}
            </span>
          </div>
        )}

        <p className="mt-1.5 text-xs text-muted">
          {perServing !== null
            ? shopMessages.product.perServingLine(
                formatVnd(perServing),
                product.proteinPerServing,
              )
            : `${product.brand} · ${shopMessages.product.authenticBadge}`}
        </p>

        {canUseWsgg30 && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-weak px-3 py-2 text-xs">
            <span className="font-medium text-ink">
              {shopMessages.product.priceAfterCoupon(
                COUPON_WSGG30.code,
                formatVnd(activeSize.price - COUPON_WSGG30.discount),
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
            <div className="mt-2 grid grid-cols-2 gap-2">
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
                        ? "border-ink bg-paper/60"
                        : "border-line bg-card"
                    }`}
                  >
                    {cheaperPct !== null && (
                      <span className="mb-1 inline-block rounded-md bg-good-weak px-1.5 py-0.5 text-[10.5px] font-bold text-good">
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
                    <span className="mt-0.5 block font-bold text-brand">
                      {formatVnd(size.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 border-t border-line pt-3.5">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <strong className="text-ink">
              {shopMessages.product.flavorHeading}
            </strong>
            <span className="truncate font-medium text-good">
              Còn hàng · HN · Vinh · ĐN · HCM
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
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-card text-ink"
                  }`}
                >
                  {flavor}
                </button>
              );
            })}
          </div>
        </div>

        {product.hasShakerGift && (
          <div className="mt-4 border-t border-line pt-3.5">
            <h2 className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Gift className="h-4 w-4 text-brand" />
              {shopMessages.product.giftHeading}
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setGiftChoice("shaker")}
                className={`rounded-xl border p-2.5 text-left ${
                  giftChoice === "shaker"
                    ? "border-brand bg-brand-weak/55"
                    : "border-line"
                }`}
              >
                <strong className="block text-[12.5px] text-brand-ink">
                  {SHAKER_GIFT.name}
                </strong>
                <span className="text-[11px] text-muted">
                  0đ (trị giá 99.000đ)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setGiftChoice("discount30k")}
                className={`rounded-xl border p-2.5 text-left ${
                  giftChoice === "discount30k"
                    ? "border-brand bg-brand-weak/55"
                    : "border-line"
                }`}
              >
                <strong className="block text-[12.5px] text-ink">
                  {shopMessages.product.giftDiscountTitle}
                </strong>
                <span className="text-[11px] text-good">Giảm 30.000đ</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nutrition Breakdown + Label Photo */}
      {(highlights.length > 0 || remainingFacts.length > 0) && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-extrabold text-ink">
              {servingTitle !== null
                ? `Trong mỗi khẩu phần (${servingTitle})`
                : shopMessages.product.labelFactsHeading}
            </h2>
            <span className="text-[11px] text-muted">Theo nhãn hãng</span>
          </div>

          {highlights.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#f7f7f8] px-1.5 py-2.5"
                >
                  <div
                    className={`text-[15px] leading-tight font-extrabold ${
                      item.accent === "brand"
                        ? "text-brand"
                        : item.accent === "good"
                          ? "text-good"
                          : "text-ink"
                    }`}
                  >
                    {item.value}
                  </div>
                  <div className="mt-1 text-[10.5px] font-medium text-muted">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {remainingFacts.length > 0 && (
            <div
              className={`mt-3 border-t border-line pt-3 ${
                labelImage !== undefined
                  ? "grid grid-cols-[1fr_5.25rem] items-start gap-3"
                  : ""
              }`}
            >
              <dl className="space-y-1.5 text-xs">
                {remainingFacts.map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-2">
                    <dt className="text-muted">{fact.label}</dt>
                    <dd className="text-right font-semibold text-ink">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {labelImage !== undefined && (
                <button
                  type="button"
                  onClick={() => setZoomedImage(labelImage)}
                  className="overflow-hidden rounded-xl border border-line bg-[#f7f7f8] p-1 text-center active:opacity-80"
                >
                  <img
                    src={labelImage}
                    alt="Ảnh nhãn thành phần"
                    loading="lazy"
                    className="h-18 w-full rounded-lg object-cover"
                  />
                  <span className="mt-1 block text-[10px] font-semibold text-ink">
                    Ảnh nhãn gốc
                  </span>
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* Authenticity badge + full details from ProductDetailsSection */}
      <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-4 text-xs leading-relaxed">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-good">
          <ShieldCheck className="h-4 w-4" />
          Nguồn gốc &amp; Cam kết WheyShop
        </div>
        <dl className="mt-2.5 grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1.5">
          <dt className="text-muted">Thương hiệu</dt>
          <dd className="font-semibold text-ink">{product.brand}</dd>
          <dt className="text-muted">Phân phối</dt>
          <dd className="text-ink">
            WheyShop · đủ tem phụ &amp; hoá đơn chính hãng
          </dd>
        </dl>
      </section>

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
