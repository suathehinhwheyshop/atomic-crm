import { Search, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { CATEGORIES, COUPON_WSGG30, PRODUCTS } from "./catalog";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

const HOME_FEATURED_LIMIT = 12;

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

  const displayedProducts = dealsOnly
    ? PRODUCTS.filter((p) => p.hasShakerGift)
    : PRODUCTS.slice(0, HOME_FEATURED_LIMIT);

  return (
    <ShopShell>
      <header className="sticky top-0 z-20 bg-card shadow-[0_1px_0_var(--color-line)]">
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
              className="h-10 w-full rounded-full bg-paper pr-10 pl-4 text-base text-ink placeholder:text-[14px] placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
            />
            <button
              type="submit"
              aria-label={shopMessages.searchButtonLabel}
              className="absolute top-1 right-1 grid h-8 w-8 place-items-center rounded-full bg-brand text-white active:opacity-85"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <Link
            to="/gio-hang"
            aria-label={shopMessages.cartButtonLabel}
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink active:bg-paper"
          >
            <ShoppingBag className="h-5 w-5" />
            {summary.totalItems > 0 && (
              <span className="absolute top-1 right-0.5 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white ring-2 ring-card">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        <div className="no-scrollbar flex items-center justify-between gap-3 overflow-x-auto px-3.5 pb-2 text-[11.5px] text-muted">
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.strip.authentic}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-ink">
            <Truck className="h-3.5 w-3.5 text-brand" />
            {shopMessages.strip.freeship}
          </span>
          <span className="shrink-0">{shopMessages.strip.branches}</span>
        </div>
      </header>

      {!dealsOnly && (
        <section
          aria-label={shopMessages.sections.categories}
          className="no-scrollbar flex gap-3 overflow-x-auto px-3.5 pt-3.5 pb-1"
        >
          {CATEGORIES.filter((cat) => cat.id !== "all").map((cat) => (
            <Link
              key={cat.id}
              to={`/danh-muc?cat=${cat.id}`}
              className="flex w-16 shrink-0 flex-col items-center text-center text-[11.5px] font-medium text-ink active:opacity-75"
            >
              <div className="mb-1.5 h-14 w-14 overflow-hidden rounded-2xl bg-card p-1.5 shadow-[0_1px_2px_rgba(29,26,27,0.06),0_4px_10px_rgba(29,26,27,0.04)]">
                {cat.thumbImage !== undefined ? (
                  <img
                    src={cat.thumbImage}
                    alt={cat.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ProductArtwork kind="whey-tub" />
                )}
              </div>
              <span className="line-clamp-2 leading-tight">
                {cat.shortLabel}
              </span>
            </Link>
          ))}
        </section>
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

      <section className="mx-3.5 mt-3 flex items-stretch overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgba(29,26,27,0.05),0_4px_12px_rgba(29,26,27,0.04)]">
        <div className="coupon-cut relative grid w-12 shrink-0 place-items-center bg-brand text-base font-extrabold text-white">
          %
        </div>
        <div className="flex-1 py-2.5 pr-2 pl-3.5 text-xs">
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
          className={`my-auto mr-3 shrink-0 rounded-full px-3 py-1.5 text-xs font-bold active:opacity-80 ${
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

      <section className="px-3.5 pt-4">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[15.5px] font-extrabold text-ink">
            {dealsOnly
              ? shopMessages.sections.dealsTitle
              : shopMessages.sections.featured}
          </h2>
          {!dealsOnly && (
            <Link
              to="/danh-muc"
              className="text-xs font-semibold text-brand-ink"
            >
              {shopMessages.sections.seeAll} ({PRODUCTS.length})
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {displayedProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        {!dealsOnly && PRODUCTS.length > HOME_FEATURED_LIMIT && (
          <Link
            to="/danh-muc"
            className="mt-4 block rounded-xl bg-card py-3 text-center text-xs font-bold text-ink shadow-[0_1px_2px_rgba(29,26,27,0.06)] active:opacity-80"
          >
            Xem tất cả {PRODUCTS.length} sản phẩm →
          </Link>
        )}
      </section>
    </ShopShell>
  );
}
