import { ArrowLeft, Search, ShoppingBag, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import {
  CATEGORIES,
  HOMEPAGE_DATA,
  HOME_SECTION_ORDER,
  PRODUCTS,
  findSize,
  normalizeSearchText,
  productsByIds,
  type CategoryId,
  type HomeSectionKey,
  type Product,
} from "./catalog";
import { pricePerServing } from "./format";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

type SortMode = "best" | "price" | "serving";

const isCategoryId = (raw: string | null): raw is CategoryId =>
  CATEGORIES.some((cat) => cat.id === raw);

const isSectionKey = (raw: string | null): raw is HomeSectionKey =>
  raw !== null && (HOME_SECTION_ORDER as readonly string[]).includes(raw);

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

  const rawSection = searchParams.get("section");
  const activeSection: HomeSectionKey | null = isSectionKey(rawSection)
    ? rawSection
    : null;
  const initialCat = searchParams.get("cat");
  const selectedCategory: CategoryId = isCategoryId(initialCat)
    ? initialCat
    : "all";
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<SortMode>("best");

  const handleSelectCategory = (cat: CategoryId) => {
    const next = new URLSearchParams(searchParams);
    next.delete("section");
    if (cat === "all") {
      next.delete("cat");
    } else {
      next.set("cat", cat);
    }
    setSearchParams(next, { replace: true });
  };

  const clearSection = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("section");
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query);
    const baseList: readonly Product[] =
      activeSection !== null
        ? productsByIds(HOMEPAGE_DATA.sections[activeSection].ids)
        : PRODUCTS.filter((product) => product.group === "main");

    const matching = baseList.filter((product) => {
      if (
        activeSection === null &&
        selectedCategory !== "all" &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      if (normalizedQuery === "") return true;
      return (
        normalizeSearchText(product.name).includes(normalizedQuery) ||
        normalizeSearchText(product.brand).includes(normalizedQuery) ||
        normalizeSearchText(product.summary).includes(normalizedQuery)
      );
    });

    // Preserve section order when browsing a curated homepage section with default sort.
    if (activeSection !== null && sort === "best") {
      return matching;
    }
    return sortProducts(matching, sort);
  }, [activeSection, selectedCategory, query, sort]);

  return (
    <ShopShell>
      <header className="sticky top-0 z-30 border-b border-line bg-card">
        <div className="flex items-center gap-1.5 px-2 py-2">
          <Link
            to="/"
            aria-label={shopMessages.backButtonLabel}
            className="grid h-9 w-9 place-items-center rounded-full text-ink"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex h-10 flex-1 items-center rounded-xl border border-line bg-paper pr-1 pl-3 focus-within:border-brand"
          >
            <input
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
              aria-label={shopMessages.searchButtonLabel}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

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
            const isActive =
              activeSection === null && cat.id === selectedCategory;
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

      {activeSection !== null && (
        <div className="mx-3.5 mt-3 flex items-center justify-between rounded-xl bg-brand-weak px-3.5 py-2 text-xs">
          <strong className="text-brand-ink">
            {HOMEPAGE_DATA.sections[activeSection].title} ({filtered.length})
          </strong>
          <button
            type="button"
            onClick={clearSection}
            className="inline-flex items-center gap-1 font-semibold text-ink"
          >
            <X className="h-3.5 w-3.5" />
            {shopMessages.category.clearSearch}
          </button>
        </div>
      )}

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
