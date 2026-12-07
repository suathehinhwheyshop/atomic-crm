import {
  ArrowLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import {
  CATEGORIES,
  HOMEPAGE_DATA,
  HOME_SECTION_ORDER,
  MAIN_PRODUCTS_COUNT,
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

interface SpotlightConfig {
  sectionKey: HomeSectionKey;
  title: string;
  subtitle: string;
  tileClass: string;
  badgeText: string;
  icon: "flash" | "clearance" | "new" | "coming";
}

const SPOTLIGHT_SECTIONS: readonly SpotlightConfig[] = [
  {
    sectionKey: "flash_sale",
    title: "Flash Sale",
    subtitle: "Giá sốc ưu đãi trong ngày",
    tileClass: "cat-tile-flash",
    badgeText: "HOT",
    icon: "flash",
  },
  {
    sectionKey: "thanh_ly",
    title: "Hàng thanh lý",
    subtitle: "Xả kho giá đáy, số lượng ít",
    tileClass: "cat-tile-clearance",
    badgeText: "GIÁ ĐÁY",
    icon: "clearance",
  },
  {
    sectionKey: "moi_ve",
    title: "Hàng mới về",
    subtitle: "Lô mới nhất vừa cập bến",
    tileClass: "cat-tile-new",
    badgeText: "MỚI",
    icon: "new",
  },
  {
    sectionKey: "sap_ve",
    title: "Hàng sắp về",
    subtitle: "Đặt trước giảm thêm 30k",
    tileClass: "cat-tile-coming",
    badgeText: "-30K",
    icon: "coming",
  },
];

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

function SpotlightIcon({ kind }: { kind: SpotlightConfig["icon"] }) {
  if (kind === "flash") return <Zap className="h-4.5 w-4.5 text-white" />;
  if (kind === "clearance")
    return <Tag className="vip-gold-text h-4.5 w-4.5" />;
  if (kind === "new") return <Sparkles className="h-4.5 w-4.5 text-white" />;
  return <Clock className="h-4.5 w-4.5 text-white" />;
}

export function CategoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { summary } = useShop();

  const rawSection = searchParams.get("section");
  const activeSection: HomeSectionKey | null = isSectionKey(rawSection)
    ? rawSection
    : null;
  const rawCat = searchParams.get("cat");
  const selectedCategory: CategoryId | null = isCategoryId(rawCat)
    ? rawCat
    : null;
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<SortMode>("best");

  const trimmedQuery = query.trim();
  const isDirectoryView =
    activeSection === null && selectedCategory === null && trimmedQuery === "";

  const categoryCounts = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    for (const product of PRODUCTS) {
      if (product.group !== "main") continue;
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const handleSelectSection = (sectionKey: HomeSectionKey) => {
    const next = new URLSearchParams();
    next.set("section", sectionKey);
    setSearchParams(next, { replace: false });
  };

  const handleSelectCategory = (cat: CategoryId) => {
    const next = new URLSearchParams();
    next.set("cat", cat);
    if (trimmedQuery !== "") {
      next.set("q", trimmedQuery);
    }
    setSearchParams(next, { replace: false });
  };

  const handleBackToDirectory = () => {
    setQuery("");
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filtered = useMemo(() => {
    if (isDirectoryView) return [];
    const normalizedQuery = normalizeSearchText(query);
    const baseList: readonly Product[] =
      activeSection !== null
        ? productsByIds(HOMEPAGE_DATA.sections[activeSection].ids)
        : PRODUCTS.filter((product) => product.group === "main");

    const matching = baseList.filter((product) => {
      if (
        activeSection === null &&
        selectedCategory !== null &&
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

    if (activeSection !== null && sort === "best") {
      return matching;
    }
    return sortProducts(matching, sort);
  }, [isDirectoryView, activeSection, selectedCategory, query, sort]);

  const mainCategories = CATEGORIES.filter((cat) => cat.id !== "all");
  const comboCount = HOMEPAGE_DATA.sections.combo.ids.length;

  const activeTitle =
    activeSection !== null
      ? HOMEPAGE_DATA.sections[activeSection].title
      : selectedCategory !== null && selectedCategory !== "all"
        ? (CATEGORIES.find((c) => c.id === selectedCategory)?.label ??
          "Danh mục")
        : trimmedQuery !== ""
          ? `Kết quả "${trimmedQuery}"`
          : "Tất cả sản phẩm";

  return (
    <ShopShell>
      <header className="sticky top-0 z-30 border-b border-line bg-card">
        <div className="flex items-center gap-1.5 px-2.5 py-2.5">
          {isDirectoryView ? (
            <Link
              to="/"
              aria-label={shopMessages.backButtonLabel}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink active:bg-paper"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleBackToDirectory}
              aria-label="Quay lại bảng danh mục"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink active:bg-paper"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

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
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa"
                className="mr-1 grid h-6 w-6 place-items-center rounded-full text-muted"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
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
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink active:bg-paper"
          >
            <ShoppingBag className="h-5 w-5" />
            {summary.totalItems > 0 && (
              <span className="absolute top-0.5 right-0 min-w-4.5 rounded-full bg-brand px-1 text-center text-[10.5px] leading-4.5 font-bold text-white">
                {summary.totalItems}
              </span>
            )}
          </Link>
        </div>

        {!isDirectoryView && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2.5">
            <button
              type="button"
              onClick={handleBackToDirectory}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink active:bg-paper"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Bảng danh mục
            </button>
            {SPOTLIGHT_SECTIONS.map((spot) => {
              const isActive = activeSection === spot.sectionKey;
              return (
                <button
                  key={spot.sectionKey}
                  type="button"
                  onClick={() => handleSelectSection(spot.sectionKey)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    isActive
                      ? "bg-ink text-white"
                      : "border border-line bg-paper text-ink"
                  }`}
                >
                  {spot.title}
                </button>
              );
            })}
            {mainCategories.map((cat) => {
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
        )}
      </header>

      {isDirectoryView ? (
        <div className="space-y-4 px-3.5 pt-3.5 pb-4">
          {/* 4 Featured Spotlight Categories */}
          <section aria-label="Danh mục nổi bật">
            <div className="mb-2.5 flex items-baseline justify-between">
              <h1 className="text-[15.5px] font-extrabold tracking-tight text-ink">
                Danh mục nổi bật
              </h1>
              <span className="text-[11px] font-medium text-muted">
                Ưu đãi &amp; hàng mới
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {SPOTLIGHT_SECTIONS.map((spot) => {
                const count =
                  HOMEPAGE_DATA.sections[spot.sectionKey].ids.length;
                return (
                  <button
                    key={spot.sectionKey}
                    type="button"
                    onClick={() => handleSelectSection(spot.sectionKey)}
                    className={`${spot.tileClass} flex min-h-[112px] flex-col justify-between rounded-2xl p-3.5 text-left text-white active:scale-[0.98]`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 backdrop-blur-xs">
                        <SpotlightIcon kind={spot.icon} />
                      </span>
                      <span className="rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white">
                        {spot.badgeText}
                      </span>
                    </div>

                    <div className="mt-3">
                      <strong className="block text-[14.5px] leading-tight font-extrabold">
                        {spot.title}
                      </strong>
                      <span className="mt-0.5 block text-[11px] leading-snug text-white/80">
                        {spot.subtitle}
                      </span>
                      <span className="mt-1.5 inline-flex items-center gap-0.5 text-[11px] font-bold text-white/95">
                        {count} sản phẩm
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Main Product Categories Grid */}
          <section aria-label="Ngành hàng sản phẩm">
            <div className="mb-2.5 flex items-baseline justify-between">
              <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
                Danh mục sản phẩm
              </h2>
              <button
                type="button"
                onClick={() => handleSelectCategory("all")}
                className="text-xs font-semibold text-brand-ink"
              >
                Tất cả ({MAIN_PRODUCTS_COUNT})
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {mainCategories.map((cat) => {
                const count = categoryCounts.get(cat.id) ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className="flex items-center gap-2.5 rounded-2xl border border-line bg-card p-2.5 text-left shadow-2xs active:scale-[0.99] active:bg-paper"
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line/70 bg-white p-1">
                      <img
                        src={`/category-icons/${cat.id}-192.webp`}
                        alt={cat.label}
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <strong className="line-clamp-2 block text-[12.5px] leading-snug font-bold text-ink">
                        {cat.label}
                      </strong>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {count} sản phẩm
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Combo & Browse All shortcuts */}
          <section className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelectSection("combo")}
              className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-card px-3.5 py-3 text-left active:bg-paper"
            >
              <span className="min-w-0">
                <strong className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink">
                  <Package className="h-4 w-4 shrink-0 text-brand" />
                  Combo tiết kiệm
                </strong>
                <span className="mt-0.5 block text-[11px] text-muted">
                  {comboCount} bộ sản phẩm
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
            </button>

            <button
              type="button"
              onClick={() => handleSelectCategory("all")}
              className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-card px-3.5 py-3 text-left active:bg-paper"
            >
              <span className="min-w-0">
                <strong className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink">
                  <LayoutGrid className="h-4 w-4 shrink-0 text-ink" />
                  Xem tất cả
                </strong>
                <span className="mt-0.5 block text-[11px] text-muted">
                  {MAIN_PRODUCTS_COUNT} sản phẩm chính
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
            </button>
          </section>
        </div>
      ) : (
        <>
          <div className="mx-3.5 mt-3 flex items-center justify-between rounded-xl bg-card px-3.5 py-2.5 text-xs shadow-2xs ring-1 ring-line">
            <strong className="text-[13px] text-ink">
              {activeTitle}{" "}
              <span className="font-semibold text-muted">
                ({filtered.length})
              </span>
            </strong>
            <button
              type="button"
              onClick={handleBackToDirectory}
              className="inline-flex items-center gap-1 font-semibold text-brand-ink"
            >
              Đổi danh mục
            </button>
          </div>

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
                  onClick={handleBackToDirectory}
                  className="mt-3 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Quay lại bảng danh mục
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
        </>
      )}
    </ShopShell>
  );
}
