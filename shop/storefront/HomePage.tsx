import { Search, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  CATEGORIES,
  COUPON_WSGG30,
  DEALS_SECTION_ORDER,
  HOMEPAGE_DATA,
  HOME_SECTION_ORDER,
  MAIN_PRODUCTS_COUNT,
  productsByIds,
  type HomeSectionKey,
} from "./catalog";
import { CheckinWidget, VipStrip } from "./LoyaltyWidgets";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

const BANNER_AUTO_MS = 4000;

function BannerSlider() {
  const banners = HOMEPAGE_DATA.banners;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % banners.length;
        const el = scrollerRef.current;
        if (el !== null && el.clientWidth > 0) {
          el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
        }
        return next;
      });
    }, BANNER_AUTO_MS);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (el === null || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIdx && idx >= 0 && idx < banners.length) {
      setActiveIdx(idx);
    }
  };

  const jumpTo = (idx: number) => {
    setActiveIdx(idx);
    const el = scrollerRef.current;
    if (el !== null && el.clientWidth > 0) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };

  return (
    <section aria-label="Banner" className="bg-card pt-2.5 pb-1">
      <div className="relative mx-3.5 overflow-hidden rounded-2xl">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        >
          {banners.map((banner) => {
            const img = (
              <img
                src={banner.image}
                alt={banner.alt}
                className="block aspect-[720/341] w-full object-cover"
              />
            );
            return (
              <div key={banner.order} className="w-full flex-none snap-center">
                {banner.to !== null ? (
                  <Link to={banner.to} className="block">
                    {img}
                  </Link>
                ) : (
                  img
                )}
              </div>
            );
          })}
        </div>

        {banners.length > 1 && (
          <div className="absolute right-0 bottom-2 left-0 flex justify-center gap-1.5">
            {banners.map((banner, idx) => (
              <button
                key={banner.order}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-label={`Banner ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIdx
                    ? "w-4 bg-white shadow-xs"
                    : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ProductShelf({ sectionKey }: { sectionKey: HomeSectionKey }) {
  const section = HOMEPAGE_DATA.sections[sectionKey];
  const items = productsByIds(section.ids);
  if (items.length === 0) return null;

  return (
    <section className="pt-4">
      <div className="mb-2.5 flex items-baseline justify-between px-3.5">
        <h2 className="text-[15.5px] font-extrabold tracking-tight text-ink">
          {section.title}
        </h2>
        <Link
          to={`/danh-muc?section=${sectionKey}`}
          className="text-xs font-semibold text-brand-ink"
        >
          {shopMessages.sections.seeAll} ({items.length})
        </Link>
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pb-1">
        {items.slice(0, 12).map((product) => (
          <ProductCard key={product.slug} product={product} compact />
        ))}
      </div>
    </section>
  );
}

export function HomePage({ dealsOnly = false }: { dealsOnly?: boolean }) {
  const { cart, summary, saveWsgg30 } = useShop();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const isCouponSaved = cart.savedCoupon === COUPON_WSGG30.code;

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(
      trimmed.length > 0
        ? `/danh-muc?q=${encodeURIComponent(trimmed)}`
        : "/danh-muc",
    );
  };

  const homeCategories = CATEGORIES.filter((cat) => cat.id !== "all");
  const sectionOrder = dealsOnly ? DEALS_SECTION_ORDER : HOME_SECTION_ORDER;

  return (
    <ShopShell>
      <header className="sticky top-0 z-30 border-b border-line bg-card">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5">
          <Link to="/" className="shrink-0">
            <img
              src="/logo.png"
              alt={shopMessages.brand}
              className="h-9 w-9 rounded-full object-cover"
            />
          </Link>

          <form
            onSubmit={handleSearch}
            onClick={() => inputRef.current?.focus()}
            className="flex h-10 flex-1 items-center rounded-xl border border-line bg-paper pr-1 pl-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"
          >
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={shopMessages.searchPlaceholder}
              aria-label={shopMessages.searchPlaceholder}
              className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-[14px] placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              onClick={(event) => event.stopPropagation()}
              aria-label={shopMessages.searchButtonLabel}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-white active:opacity-85"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <Link
            to="/gio-hang"
            aria-label={shopMessages.cartButtonLabel}
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink active:bg-paper"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.85} />
            {summary.totalItems > 0 && (
              <span className="absolute top-1 right-0.5 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white ring-2 ring-card">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-4 px-3.5 pb-2 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.strip.authentic}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <Truck className="h-3.5 w-3.5 text-brand-ink" />
            {shopMessages.strip.freeship}
          </span>
        </div>
      </header>

      {!dealsOnly && (
        <>
          <BannerSlider />

          <section
            aria-label={shopMessages.sections.categories}
            className="bg-card px-3.5 pt-3 pb-4"
          >
            <div className="grid grid-cols-5 gap-x-2 gap-y-3">
              {homeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/danh-muc?cat=${cat.id}`}
                  className="flex flex-col items-center text-center text-[11px] font-medium text-ink active:opacity-75"
                >
                  <div className="mb-1.5 aspect-square w-full overflow-hidden rounded-2xl border border-line/80 bg-white p-1 shadow-2xs">
                    <img
                      src={`/category-icons/${cat.id}-192.webp`}
                      alt={cat.label}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="line-clamp-2 leading-tight">
                    {cat.label}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      {dealsOnly && (
        <section className="px-3.5 pt-4">
          <h1 className="text-lg font-extrabold text-ink">
            {shopMessages.sections.dealsTitle}
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            {shopMessages.sections.dealsSubtitle}
          </p>
        </section>
      )}

      {!dealsOnly && (
        <>
          <CheckinWidget />
          <VipStrip />
        </>
      )}

      <section className="mx-3.5 mt-3 flex items-stretch overflow-hidden rounded-xl border border-line bg-card">
        <div className="coupon-cut relative grid w-12 shrink-0 place-items-center bg-brand text-xs font-extrabold text-white">
          -30K
        </div>
        <div className="flex-1 py-2.5 pr-2 pl-3.5 text-xs">
          <strong className="block text-[13px] text-ink">
            Mã {COUPON_WSGG30.code}{" "}
            <span className="font-normal text-muted">· Đơn từ 1 triệu</span>
          </strong>
          <span className="text-[11px] text-muted">
            {shopMessages.coupon.rule}
          </span>
        </div>
        <button
          type="button"
          onClick={saveWsgg30}
          disabled={isCouponSaved}
          className={`my-auto mr-3 shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold active:opacity-80 ${
            isCouponSaved ? "bg-good-weak text-good" : "bg-ink text-white"
          }`}
        >
          {isCouponSaved
            ? shopMessages.coupon.savedButton
            : shopMessages.coupon.saveButton}
        </button>
      </section>

      {sectionOrder.map((key) => (
        <ProductShelf key={key} sectionKey={key} />
      ))}

      {!dealsOnly && (
        <div className="px-3.5 pt-5">
          <Link
            to="/danh-muc?cat=all"
            className="block rounded-xl border border-line bg-card py-3 text-center text-xs font-bold text-ink active:opacity-80"
          >
            Xem tất cả {MAIN_PRODUCTS_COUNT} sản phẩm →
          </Link>
        </div>
      )}
    </ShopShell>
  );
}
