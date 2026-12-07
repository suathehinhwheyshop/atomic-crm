import { ArrowLeft, Search, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import {
  CATEGORIES,
  PRODUCTS,
  findSize,
  normalizeSearchText,
  type CategoryId,
  type Product,
} from "./catalog";
import { pricePerServing } from "./format";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

type SortMode = "popular" | "price" | "serving";

const PAGE_SIZE = 24;

const isCategoryId = (raw: string | null): raw is CategoryId =>
  CATEGORIES.some((cat) => cat.id === raw);

const sortProducts = (list: readonly Product[], mode: SortMode): Product[] => {
  const copy = [...list];
  if (mode === "price") {
    return copy.sort((a, b) => findSize(a).price - findSize(b).price);
  }
  if (mode === "serving") {
    return copy.sort((a, b) => {
      const sa = findSize(a);
      const sb = findSize(b);
      const pa =
        pricePerServing(sa.price, sa.servings) ?? Number.MAX_SAFE_INTEGER;
      const pb =
        pricePerServing(sb.price, sb.servings) ?? Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  }
  return copy;
};

export function CategoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { summary } = useShop();

  const initialCat = searchParams.get("cat");
  const selectedCategory: CategoryId = isCategoryId(initialCat)
    ? initialCat
    : "all";
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<SortMode>("popular");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const handleSelectCategory = (cat: CategoryId) => {
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    if (cat === "all") {
      next.delete("cat");
    } else {
      next.set("cat", cat);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query);
    const matching = PRODUCTS.filter((product) => {
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return false;
      }
      if (normalizedQuery === "") return true;
      const haystack = normalizeSearchText(
        `${product.name} ${product.brand} ${product.summary}`,
      );
      return haystack.includes(normalizedQuery);
    });
    return sortProducts(matching, sort);
  }, [selectedCategory, query, sort]);

  const visibleProducts = filtered.slice(0, visibleCount);
  const remainingCount = filtered.length - visibleProducts.length;

  return (
    <ShopShell>
      <header className="sticky top-0 z-20 bg-card shadow-[0_1px_0_var(--color-line)]">
        <div className="flex items-center gap-1.5 px-2 py-2">
          <Link
            to="/"
            aria-label={shopMessages.backButtonLabel}
            className="grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={shopMessages.searchPlaceholder}
              aria-label={shopMessages.searchPlaceholder}
              className="h-10 w-full rounded-full bg-paper pr-3.5 pl-9.5 text-base text-ink placeholder:text-[14px] placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
            />
          </div>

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

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2.5">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-ink text-white"
                    : "bg-paper text-ink active:opacity-75"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 text-xs">
        <div className="flex items-center gap-1.5">
          {(
            [
              ["popular", shopMessages.category.sortBestSelling],
              ["price", shopMessages.category.sortPriceAsc],
              ["serving", shopMessages.category.sortPerServing],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSort(id)}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                sort === id
                  ? "bg-brand-weak text-brand-ink"
                  : "bg-card text-muted shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="shrink-0 text-[11.5px] text-muted">
          {filtered.length} SP
        </span>
      </div>

      <section className="px-3.5 pt-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-card p-6 text-center text-sm text-muted shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <p>{shopMessages.category.empty}</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                handleSelectCategory("all");
              }}
              className="mt-3 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white"
            >
              {shopMessages.category.clearSearch}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              {visibleProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="mt-4 w-full rounded-xl bg-card py-3 text-center text-xs font-bold text-ink shadow-[0_1px_2px_rgba(29,26,27,0.06)] active:opacity-80"
              >
                Xem thêm {Math.min(PAGE_SIZE, remainingCount)} sản phẩm (còn{" "}
                {remainingCount})
              </button>
            )}
          </>
        )}
      </section>
    </ShopShell>
  );
}
