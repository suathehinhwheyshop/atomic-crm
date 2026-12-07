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
const HOME_CATEGORY_LIMIT = 8;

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

  const homeCategories = CATEGORIES.filter((cat) => cat.id !== "all").slice(
    0,
    HOME_CATEGORY_LIMIT,
  );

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
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={shopMessages.searchPlaceholder}
              aria-label={shopMessages.searchPlaceholder}
              className="h-10 w-full rounded-xl bg-paper pr-3.5 pl-9.5 text-base text-ink placeholder:text-[14px] placeholder:text-muted focus:ring-2 focus:ring-ink/15 focus:outline-none"
            />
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

        <div className="flex items-center gap-4 px-3.5 pb-2.5 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.strip.authentic}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <Truck className="h-3.5 w-3.5 text-muted" />
            {shopMessages.strip.freeship}
          </span>
        </div>
      </header>

      {!dealsOnly && (
        <section
          aria-label={shopMessages.sections.categories}
          className="bg-card px-3.5 pt-3 pb-4"
        >
          <div className="grid grid-cols-4 gap-x-2.5 gap-y-3">
            {homeCategories.map((cat) => {
              const thumbImage = PRODUCTS.find(
                (p) => p.category === cat.id && p.images.length > 0,
              )?.images[0];
              return (
                <Link
                  key={cat.id}
                  to={`/danh-muc?cat=${cat.id}`}
                  className="flex flex-col items-center text-center text-[11.5px] font-medium text-ink active:opacity-75"
                >
                  <div className="mb-1.5 aspect-square w-full overflow-hidden rounded-2xl bg-[#f7f7f8] p-2">
                    {thumbImage !== undefined ? (
                      <img
                        src={thumbImage}
                        alt={cat.label}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ProductArtwork kind={cat.artwork} />
                    )}
                  </div>
                  <span className="line-clamp-1 leading-tight">
                    {cat.label}
                  </span>
                </Link>
              );
            })}
          </div>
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

      <section className="px-3.5 pt-4">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[15.5px] font-extrabold tracking-tight text-ink">
            {dealsOnly
              ? shopMessages.sections.dealsTitle
              : shopMessages.sections.featured}
          </h2>
          {!dealsOnly && (
            <Link
              to="/danh-muc"
              className="text-xs font-medium text-muted active:text-ink"
            >
              Tất cả {PRODUCTS.length} SP →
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
            className="mt-4 block rounded-xl border border-line bg-card py-3 text-center text-xs font-bold text-ink active:opacity-80"
          >
            Xem tất cả {PRODUCTS.length} sản phẩm →
          </Link>
        )}
      </section>
    </ShopShell>
  );
}
