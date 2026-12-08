import rawCatalog from "./catalogData.json";
import rawHomepage from "./homepageData.json";
import rawVouchers from "./voucherData.json";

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
  | "accessories"
  | "combo";

export type ProductGroup = "main" | "clearance" | "combo";
export type ProductStatus = "in-stock" | "preorder" | "mixed";
export type BranchId = "hn" | "vinh" | "dn" | "hcm";
export type GiftOption = string;

export interface ProductGift {
  id: string;
  name: string;
  type: "tang_qua" | "giam_tien";
  value: number;
}

export type ArtworkKind =
  "whey-tub" | "creatine-tub" | "vitamin-jar" | "shaker" | "pill-box";

export interface ProductSize {
  id: string;
  label: string;
  servings?: number;
  price: number;
  vipPrice?: number;
  compareAtPrice?: number;
  sku: string;
}

export interface LabelFact {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  group: ProductGroup;
  name: string;
  shortName: string;
  brand: string;
  category: Exclude<CategoryId, "all">;
  artwork: ArtworkKind;
  images: readonly string[];
  accentColor: string;
  status: ProductStatus;
  preorderFlavors: readonly string[];
  outOfStockFlavors: readonly string[];
  freeShipping: boolean;
  soldCount: number;
  ratingAvg?: number;
  ratingCount?: number;
  proteinPerServing?: string;
  hasShakerGift: boolean;
  gifts: readonly ProductGift[];
  perkBadge?: string;
  flavors: readonly string[];
  sizes: readonly ProductSize[];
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

export interface CategoryTab {
  id: CategoryId;
  label: string;
  artwork: ArtworkKind;
}

// Keep the existing 10 main categories untouched (plus "all" and "combo" for
// navigating to combo bundles).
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
  group: ProductGroup;
  name: string;
  shortName: string;
  brand: string;
  category: Exclude<CategoryId, "all">;
  images: string[];
  status: ProductStatus;
  preorderFlavors: string[];
  outOfStockFlavors?: string[];
  freeShipping: boolean;
  soldCount: number;
  ratingAvg?: number;
  ratingCount?: number;
  proteinPerServing?: string;
  hasShakerGift: boolean;
  gifts?: ProductGift[];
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
  combo: "whey-tub",
};

// Hide cloned [COMBO] website variant listings on Zalo storefront per owner policy.
const isComboListing = (
  item: Pick<RawCatalogItem, "group" | "name">,
): boolean =>
  item.group === "combo" ||
  item.name.trim().toUpperCase().startsWith("[COMBO]");

export const PRODUCTS: readonly Product[] = (rawCatalog as RawCatalogItem[])
  .filter((item) => !isComboListing(item))
  .map((item) => ({
    ...item,
    outOfStockFlavors: item.outOfStockFlavors ?? [],
    gifts: item.gifts ?? [],
    artwork: ARTWORK_BY_CATEGORY[item.category],
    accentColor: "#fa4f26",
  }));

export interface WebVoucher {
  code: string;
  type: "fixed" | "percent";
  value: number;
  maxDiscount: number;
  minSubtotal: number;
  scope: "category" | "products";
  productSlugs: readonly string[];
  onePerCustomer: boolean;
  expiresAt: string | null;
}

interface RawVoucherData {
  categorySlugs: string[];
  vouchers: WebVoucher[];
}

const VOUCHER_DATA = rawVouchers as RawVoucherData;
export const VOUCHER_CATEGORY_SLUGS: ReadonlySet<string> = new Set(
  VOUCHER_DATA.categorySlugs,
);
export const WEB_VOUCHERS: readonly WebVoucher[] = VOUCHER_DATA.vouchers;

export const findWebVoucher = (rawCode: string): WebVoucher | undefined => {
  const code = rawCode.trim().toUpperCase();
  return WEB_VOUCHERS.find((v) => v.code === code);
};

export const isProductInVoucherScope = (
  slug: string,
  voucher: WebVoucher,
): boolean => {
  if (voucher.scope === "products") {
    return voucher.productSlugs.includes(slug);
  }
  return VOUCHER_CATEGORY_SLUGS.has(slug);
};

export const isFlavorOutOfStock = (product: Product, flavor: string): boolean =>
  product.outOfStockFlavors.some(
    (oos) => oos.trim().toLowerCase() === flavor.trim().toLowerCase(),
  );

export const resolveProductGift = (
  product: Product,
  rawGiftId: string | null | undefined,
): ProductGift | null => {
  if (product.gifts.length === 0) return null;
  if (rawGiftId) {
    const exact = product.gifts.find((g) => g.id === rawGiftId);
    if (exact) return exact;
    if (rawGiftId === "discount30k") {
      const discountGift = product.gifts.find((g) => g.type === "giam_tien");
      if (discountGift) return discountGift;
    }
    if (rawGiftId === "shaker") {
      const physicalGift = product.gifts.find((g) => g.type === "tang_qua");
      if (physicalGift) return physicalGift;
    }
  }
  return product.gifts[0];
};

const PRODUCT_BY_SLUG = new Map<string, Product>(
  PRODUCTS.map((product) => [product.slug, product]),
);

export const findProduct = (slug: string): Product | undefined =>
  PRODUCT_BY_SLUG.get(slug);

export const productsByIds = (ids: readonly string[]): Product[] => {
  const result: Product[] = [];
  for (const id of ids) {
    const product = PRODUCT_BY_SLUG.get(id);
    if (product !== undefined) {
      result.push(product);
    }
  }
  return result;
};

export const findSize = (product: Product, sizeId?: string): ProductSize =>
  product.sizes.find((size) => size.id === sizeId) ??
  product.sizes[product.sizes.length - 1];

export const isFlavorPreorder = (product: Product, flavor: string): boolean => {
  if (product.status === "preorder") return true;
  if (product.status === "mixed") {
    return product.preorderFlavors.includes(flavor);
  }
  return false;
};

export type HomeSectionKey =
  | "flash_sale"
  | "ban_chay"
  | "dat_truoc"
  | "moi_ve"
  | "sap_ve"
  | "combo"
  | "thanh_ly";

export interface HomeBanner {
  order: number;
  alt: string;
  image: string;
  to: string | null;
}

export interface HomeSectionData {
  title: string;
  ids: readonly string[];
}

export interface HomepageConfig {
  banners: readonly HomeBanner[];
  sections: Record<HomeSectionKey, HomeSectionData>;
}

export const HOMEPAGE_DATA = rawHomepage as HomepageConfig;

const CLEARANCE_SLUGS = new Set<string>(HOMEPAGE_DATA.sections.thanh_ly.ids);

export const isClearanceProduct = (product: Product): boolean =>
  product.group === "clearance" || CLEARANCE_SLUGS.has(product.slug);

export const HOME_SECTION_ORDER: readonly HomeSectionKey[] = [
  "flash_sale",
  "ban_chay",
  "dat_truoc",
  "moi_ve",
  "sap_ve",
  "thanh_ly",
];

export const MAIN_PRODUCTS_COUNT = PRODUCTS.filter(
  (product) => !isClearanceProduct(product),
).length;

export const DEALS_SECTION_ORDER: readonly HomeSectionKey[] = [
  "flash_sale",
  "dat_truoc",
  "thanh_ly",
];

export const POPULAR_SEARCH_TERMS: readonly string[] = [
  "Whey Isolate",
  "Creatine",
  "Omega-3",
  "Vitamin D3 K2",
  "Pre-Workout",
  "Sữa tăng cân",
];

const CATEGORY_LABEL_BY_ID = new Map<CategoryId, string>(
  CATEGORIES.map((cat) => [cat.id, cat.label]),
);

export const matchesProductQuery = (
  product: Product,
  rawQuery: string,
): boolean => {
  const normalized = normalizeSearchText(rawQuery);
  if (normalized === "") return true;
  const tokens = normalized.split(/\s+/).filter((token) => token.length > 0);
  const categoryLabel = CATEGORY_LABEL_BY_ID.get(product.category) ?? "";
  const haystack = normalizeSearchText(
    `${product.name} ${product.brand} ${categoryLabel} ${product.summary}`,
  );
  return tokens.every((token) => haystack.includes(token));
};

export const CART_UPSELL_SLUG = "now-omega-3-90-vien";

export const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
