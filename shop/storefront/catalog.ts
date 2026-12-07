import rawCatalog from "./catalogData.json";

export type CategoryId =
  | "all"
  | "whey"
  | "mass"
  | "creatine"
  | "preworkout"
  | "bcaa"
  | "omega"
  | "vitamin"
  | "running"
  | "fatburner"
  | "accessories";

export type BranchId = "hn" | "vinh" | "dn" | "hcm";

export type GiftOption = "shaker" | "discount30k" | "none";

export type ArtworkKind =
  "whey-tub" | "creatine-tub" | "vitamin-jar" | "shaker" | "pill-box";

export interface ProductSize {
  id: string;
  label: string;
  servings?: number;
  price: number;
  compareAtPrice?: number;
  sku: string;
}

export interface LabelFact {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  category: Exclude<CategoryId, "all">;
  artwork: ArtworkKind;
  images: readonly string[];
  accentColor: string;
  proteinPerServing?: string;
  hasShakerGift: boolean;
  perkBadge?: string;
  flavors: readonly string[];
  sizes: readonly ProductSize[];
  availableBranches: readonly BranchId[];
  summary: string;
  labelFacts: readonly LabelFact[];
}

export interface Branch {
  id: BranchId;
  city: string;
  label: string;
}

export const BRANCHES: readonly Branch[] = [
  { id: "hn", city: "Hà Nội", label: "Chi nhánh Hà Nội" },
  { id: "vinh", city: "Vinh", label: "Chi nhánh TP. Vinh" },
  { id: "dn", city: "Đà Nẵng", label: "Chi nhánh Đà Nẵng" },
  { id: "hcm", city: "TP.HCM", label: "Chi nhánh TP.HCM" },
];

export const COUPON_WSGG30 = {
  code: "WSGG30",
  discount: 30_000,
  minSubtotal: 1_000_000,
} as const;

export const NO_GIFT_DISCOUNT = 30_000;

export const SHAKER_GIFT = {
  name: "Bình lắc WheyShop 700ml",
  worthPrice: 99_000,
  artwork: "shaker" as ArtworkKind,
} as const;

interface RawCatalogItem {
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  category: Exclude<CategoryId, "all">;
  images: string[];
  proteinPerServing?: string;
  hasShakerGift: boolean;
  perkBadge?: string;
  flavors: string[];
  sizes: ProductSize[];
  summary: string;
  labelFacts: LabelFact[];
}

const ARTWORK_BY_CATEGORY: Record<Exclude<CategoryId, "all">, ArtworkKind> = {
  whey: "whey-tub",
  mass: "whey-tub",
  creatine: "creatine-tub",
  preworkout: "creatine-tub",
  bcaa: "creatine-tub",
  omega: "vitamin-jar",
  vitamin: "vitamin-jar",
  running: "pill-box",
  fatburner: "vitamin-jar",
  accessories: "shaker",
};

const ALL_BRANCH_IDS: readonly BranchId[] = ["hn", "vinh", "dn", "hcm"];

// Full 109-product catalog exported from wheyshop.vn on 2026-12-07.
// Owner decision: every item defaults to in-stock (no pre-order badge).
export const PRODUCTS: readonly Product[] = (
  rawCatalog as RawCatalogItem[]
).map((item) => ({
  ...item,
  artwork: ARTWORK_BY_CATEGORY[item.category] ?? "whey-tub",
  accentColor: "#fa4f26",
  availableBranches: ALL_BRANCH_IDS,
}));

export interface CategoryTab {
  id: CategoryId;
  label: string;
  shortLabel: string;
  thumbImage?: string;
}

const CATEGORY_DEFS: readonly {
  id: CategoryId;
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "Tất cả", shortLabel: "Tất cả" },
  { id: "whey", label: "Whey Protein", shortLabel: "Whey" },
  { id: "mass", label: "Sữa tăng cân", shortLabel: "Tăng cân" },
  { id: "creatine", label: "Creatine", shortLabel: "Creatine" },
  { id: "preworkout", label: "Tăng sức mạnh", shortLabel: "Pre-Workout" },
  { id: "bcaa", label: "BCAA & EAA", shortLabel: "BCAA · EAA" },
  { id: "omega", label: "Dầu cá Omega-3", shortLabel: "Omega-3" },
  { id: "vitamin", label: "Vitamin khoáng chất", shortLabel: "Vitamin" },
  { id: "running", label: "Dinh dưỡng chạy bộ", shortLabel: "Chạy bộ" },
  { id: "fatburner", label: "Giảm cân", shortLabel: "Giảm cân" },
  { id: "accessories", label: "Phụ kiện tập gym", shortLabel: "Phụ kiện" },
];

export const CATEGORIES: readonly CategoryTab[] = CATEGORY_DEFS.map((def) => {
  const sample =
    def.id === "all"
      ? PRODUCTS[0]
      : PRODUCTS.find((p) => p.category === def.id && p.images.length > 0);
  return {
    ...def,
    thumbImage: sample?.images[0],
  };
});

// Prefer an affordable daily companion item for the single cart upsell slot.
export const CART_UPSELL_SLUG =
  PRODUCTS.find((p) => p.slug === "now-omega-3-90-vien")?.slug ??
  PRODUCTS.find((p) => p.category === "vitamin")?.slug ??
  PRODUCTS[0].slug;

export const findProduct = (slug: string): Product | undefined =>
  PRODUCTS.find((product) => product.slug === slug);

export const findSize = (product: Product, sizeId?: string): ProductSize =>
  product.sizes.find((size) => size.id === sizeId) ??
  product.sizes[product.sizes.length - 1];

// Strip Vietnamese diacritics so queries like "tang can" or "dau ca" match.
export const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
