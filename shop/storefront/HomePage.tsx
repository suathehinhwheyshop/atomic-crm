import { Search, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  CATEGORIES,
  COUPON_WSGG30,
  FEATURED_PRODUCTS,
  PRODUCTS,
} from "./catalog";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { ProductCard } from "./ProductCard";
import { useShop } from "./useShop";
import { ShopShell } from "./ShopShell";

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
    ? PRODUCTS.filter((p) => p.hasShakerGift).slice(0, 24)
    : FEATURED_PRODUCTS;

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
          <section className="mx-3.5 mt-3 rounded-2xl bg-ink p-4 text-white shadow-xs">
            <p className="text-[11px] font-bold tracking-wider text-brand uppercase">
              {shopMessages.hero.eyebrow}
            </p>
            <h1 className="mt-1 text-lg leading-tight font-extrabold">
              {shopMessages.hero.title}
            </h1>
            <p className="mt-1 text-xs text-white/80">
              {shopMessages.hero.subtitle}
            </p>
            <Link
              to="/danh-muc"
              className="mt-3 inline-block rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-white"
            >
              {shopMessages.hero.cta}
            </Link>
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
                <div className="mb-1.5 h-14 w-14 overflow-hidden rounded-2xl border border-line bg-card p-1 shadow-2xs">
                  <ProductArtwork kind={cat.artwork} />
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

      <section className="px-3.5 pt-4">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[15.5px] font-extrabold text-ink">
            {shopMessages.sections.featured}
          </h2>
          {!dealsOnly && (
            <Link
              to="/danh-muc"
              className="text-xs font-semibold text-brand-ink"
            >
              {shopMessages.sections.seeAll}
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {displayedProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </ShopShell>
  );
}
