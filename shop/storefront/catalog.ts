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
  origin: string;
  category: Exclude<CategoryId, "all">;
  artwork: ArtworkKind;
  images?: readonly string[];
  accentColor: string;
  soldCount: number;
  proteinPerServing?: string;
  hasShakerGift: boolean;
  perkBadge?: string;
  flavors: readonly string[];
  sizes: readonly ProductSize[];
  availableBranches: readonly BranchId[];
  summary: string;
  usage: string;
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

export interface CategoryTab {
  id: CategoryId;
  label: string;
  artwork: ArtworkKind;
}

export const CATEGORIES: readonly CategoryTab[] = [
  { id: "all", label: "Tất cả", artwork: "whey-tub" },
  { id: "whey", label: "Whey Protein", artwork: "whey-tub" },
  { id: "mass", label: "Sữa tăng cân", artwork: "whey-tub" },
  { id: "creatine", label: "Creatine", artwork: "creatine-tub" },
  { id: "preworkout", label: "Tăng sức mạnh", artwork: "creatine-tub" },
  { id: "bcaa", label: "BCAA & EAA", artwork: "creatine-tub" },
  { id: "omega", label: "Dầu cá Omega-3", artwork: "vitamin-jar" },
  { id: "vitamin", label: "Vitamin khoáng chất", artwork: "vitamin-jar" },
  { id: "running", label: "Chạy bộ", artwork: "shaker" },
  { id: "fatburner", label: "Giảm cân", artwork: "vitamin-jar" },
  { id: "accessories", label: "Phụ kiện Gym", artwork: "pill-box" },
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
  running: "shaker",
  fatburner: "vitamin-jar",
  accessories: "pill-box",
};

const ALL_BRANCHES: readonly BranchId[] = ["hn", "vinh", "dn", "hcm"];

// Full 109-product catalog exported from wheyshop.vn on 2026-12-07.
// Owner decision: every listed item defaults to in-stock (no pre-order badge).
export const PRODUCTS: readonly Product[] = (
  rawCatalog as RawCatalogItem[]
).map((item, index) => ({
  slug: item.slug,
  name: item.name,
  shortName: item.shortName,
  brand: item.brand,
  origin: "Chính hãng",
  category: item.category,
  artwork: ARTWORK_BY_CATEGORY[item.category],
  images: item.images,
  accentColor: "#fa4f26",
  soldCount: Math.max(25, 220 - index),
  proteinPerServing: item.proteinPerServing,
  hasShakerGift: item.hasShakerGift,
  perkBadge: item.perkBadge,
  flavors: item.flavors,
  sizes: item.sizes,
  availableBranches: ALL_BRANCHES,
  summary: item.summary,
  usage:
    "Dùng theo hướng dẫn in trên bao bì sản phẩm hoặc nhắn Zalo OA WheyShop để được tư vấn liều dùng phù hợp mục tiêu.",
  labelFacts: item.labelFacts,
}));

export const FEATURED_PRODUCTS: readonly Product[] = [
  ...PRODUCTS.filter((p) => p.category === "whey").slice(0, 6),
  ...PRODUCTS.filter((p) => p.category !== "whey").slice(0, 6),
];

export const CART_UPSELL_SLUG = "now-omega-3-90-vien";

export const findProduct = (slug: string): Product | undefined =>
  PRODUCTS.find((product) => product.slug === slug);

export const findSize = (product: Product, sizeId?: string): ProductSize =>
  product.sizes.find((size) => size.id === sizeId) ??
  product.sizes[product.sizes.length - 1];
