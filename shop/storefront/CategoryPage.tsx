import { ArrowLeft, Search, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import {
  CATEGORIES,
  PRODUCTS,
  findSize,
  type CategoryId,
  type Product,
} from "./catalog";
import { pricePerServing } from "./format";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { useShop } from "./useShop";
import { ShopShell } from "./ShopShell";

type SortMode = "best" | "price" | "serving";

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
  return copy.sort((a, b) => b.soldCount - a.soldCount);
};

export function CategoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { summary } = useShop();

  const initialCat = searchParams.get("cat");
  const selectedCategory: CategoryId = isCategoryId(initialCat)
    ? initialCat
    : "all";
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<SortMode>("best");

  const handleSelectCategory = (cat: CategoryId) => {
    const next = new URLSearchParams(searchParams);
    if (cat === "all") {
      next.delete("cat");
    } else {
      next.set("cat", cat);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matching = PRODUCTS.filter((product) => {
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return false;
      }
      if (normalizedQuery === "") return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.brand.toLowerCase().includes(normalizedQuery) ||
        product.summary.toLowerCase().includes(normalizedQuery)
      );
    });
    return sortProducts(matching, sort);
  }, [selectedCategory, query, sort]);

  return (
    <ShopShell>
      <header className="sticky top-0 z-20 border-b border-line bg-card">
        <div className="flex items-center gap-1.5 px-2 py-2">
          <Link
            to="/"
            aria-label={shopMessages.backButtonLabel}
            className="grid h-9 w-9 place-items-center rounded-full text-ink"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={shopMessages.searchPlaceholder}
              aria-label={shopMessages.searchPlaceholder}
              className="h-9 w-full rounded-full bg-paper pr-3 pl-9 text-[13.5px] text-ink placeholder:text-muted focus:outline-2 focus:outline-brand"
            />
          </div>

          <Link
            to="/gio-hang"
            aria-label={shopMessages.cartButtonLabel}
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink"
          >
            <ShoppingBag className="h-5 w-5" />
            {summary.totalItems > 0 && (
              <span className="absolute top-0.5 right-0 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        <div className="flex gap-1.5 overflow-x-auto px-3 pb-2.5">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  isActive
                    ? "bg-ink text-white"
                    : "border border-line bg-paper text-ink"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex items-center gap-1.5 px-3.5 pt-3 text-xs">
        {(
          [
            ["best", shopMessages.category.sortBestSelling],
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
                : "bg-card text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="px-3.5 pt-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-line bg-card p-6 text-center text-sm text-muted">
            <p>{shopMessages.category.empty}</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                handleSelectCategory("all");
              }}
              className="mt-3 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-white"
            >
              {shopMessages.category.clearSearch}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </section>
    </ShopShell>
  );
}
