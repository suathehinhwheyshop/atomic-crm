import { Search, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  CATEGORIES,
  COUPON_WSGG30,
  DEALS_SECTION_ORDER,
  HOMEPAGE_DATA,
  HOME_SECTION_ORDER,
  productsByIds,
  type HomeSectionKey,
} from "./catalog";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

function ProductShelf({ sectionKey }: { sectionKey: HomeSectionKey }) {
  const section = HOMEPAGE_DATA.sections[sectionKey];
  const items = productsByIds(section.ids);
  if (items.length === 0) return null;

  return (
    <section className="pt-4">
      <div className="mb-2.5 flex items-baseline justify-between px-3.5">
        <h2 className="text-[15.5px] font-extrabold text-ink">
          {section.title}
        </h2>
        <Link
          to={`/danh-muc?section=${sectionKey}`}
          className="text-xs font-semibold text-brand-ink"
        >
          {shopMessages.sections.seeAll} ({items.length})
        </Link>
      </div>
      <div className="flex gap-2.5 overflow-x-auto px-3.5 pb-1">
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

  const sectionOrder = dealsOnly ? DEALS_SECTION_ORDER : HOME_SECTION_ORDER;

  return (
    <ShopShell>
      <header className="sticky top-0 z-20 border-b border-line bg-card">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5">
          <Link to="/" className="shrink-0">
            <img
              src="/logo.png"
              alt={shopMessages.brand}
              className="h-9 w-9 rounded-full object-cover"
            />
          </Link>

          <form onSubmit={handleSearch} className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={shopMessages.searchPlaceholder}
              aria-label={shopMessages.searchPlaceholder}
              className="h-9.5 w-full rounded-full border border-brand/40 bg-paper pr-10 pl-3.5 text-[13.5px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              aria-label={shopMessages.searchButtonLabel}
              className="absolute top-1 right-1 grid h-7.5 w-7.5 place-items-center rounded-full bg-brand text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <Link
            to="/gio-hang"
            aria-label={shopMessages.cartButtonLabel}
            className="relative grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full text-ink"
          >
            <ShoppingBag className="h-5 w-5" />
            {summary.totalItems > 0 && (
              <span className="absolute top-0.5 right-0 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 overflow-x-auto px-3.5 pb-2 text-[11.5px] text-muted">
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.strip.authentic}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink">
            <Truck className="h-3.5 w-3.5 text-brand-ink" />
            {shopMessages.strip.freeship}
          </span>
          <span className="shrink-0">{shopMessages.strip.branches}</span>
        </div>
      </header>

      {!dealsOnly && (
        <>
          <section
            aria-label="Banner"
            className="mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5"
          >
            {HOMEPAGE_DATA.banners.map((banner) => {
              const imageEl = (
                <img
                  src={banner.image}
                  alt={banner.alt}
                  className="block aspect-[720/341] w-full rounded-2xl object-cover shadow-xs"
                />
              );
              return (
                <div key={banner.order} className="w-full shrink-0 snap-center">
                  {banner.to !== null ? (
                    <Link to={banner.to} className="block">
                      {imageEl}
                    </Link>
                  ) : (
                    imageEl
                  )}
                </div>
              );
            })}
          </section>

          <section
            aria-label={shopMessages.sections.categories}
            className="flex gap-2.5 overflow-x-auto px-3.5 pt-3.5 pb-1"
          >
            {CATEGORIES.filter((cat) => cat.id !== "all").map((cat) => (
              <Link
                key={cat.id}
                to={`/danh-muc?cat=${cat.id}`}
                className="flex w-18 shrink-0 flex-col items-center text-center text-[11.5px] font-medium text-ink"
              >
                <div className="mb-1.5 h-14 w-14 overflow-hidden rounded-2xl bg-[#ECE4E2]">
                  <img
                    src={`/category-icons/${cat.id}-192.webp`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="leading-tight">{cat.label}</span>
              </Link>
            ))}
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

      <section className="mx-3.5 mt-3 flex items-stretch overflow-hidden rounded-xl border border-line bg-card shadow-2xs">
        <div className="grid w-12 shrink-0 place-items-center bg-brand text-base font-extrabold text-white">
          %
        </div>
        <div className="flex-1 px-3 py-2.5 text-xs">
          <strong className="block text-[13.5px] text-ink">
            {shopMessages.coupon.codeLabel} ·{" "}
            <span className="text-brand-ink">{COUPON_WSGG30.code}</span>
          </strong>
          <span className="text-muted">{shopMessages.coupon.rule}</span>
        </div>
        <button
          type="button"
          onClick={saveWsgg30}
          disabled={isCouponSaved}
          className={`my-auto mr-3 rounded-full px-3 py-1.5 text-xs font-bold ${
            isCouponSaved
              ? "bg-good-weak text-good"
              : "bg-brand-weak text-brand-ink"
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
    </ShopShell>
  );
}
