export type CategoryId =
  "all" | "whey" | "creatine" | "vitamin" | "accessories";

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
  { id: "creatine", label: "Creatine", artwork: "creatine-tub" },
  { id: "vitamin", label: "Vitamin", artwork: "vitamin-jar" },
  { id: "accessories", label: "Phụ kiện", artwork: "shaker" },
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

// 5 real Whey Protein products exported from wheyshop.vn on 2026-12-07 with
// local product photos under shop/public/products/, plus companion items for
// the Creatine/Vitamin/Cart-upsell flows until the full catalog is wired.
export const PRODUCTS: readonly Product[] = [
  {
    slug: "nutrabio-whey-protein-isolate",
    name: "NutraBio Whey Protein Isolate 5Lbs (74 Servings)",
    shortName: "NutraBio Whey Isolate",
    brand: "NutraBio",
    origin: "Mỹ",
    category: "whey",
    artwork: "whey-tub",
    images: [
      "/products/nutrabio-whey-protein-isolate-5lbs-74-servings-1.jpg",
      "/products/nutrabio-whey-protein-isolate-5lbs-74-servings-2.jpg",
      "/products/nutrabio-whey-protein-isolate-5lbs-74-servings-3.jpg",
    ],
    accentColor: "#c9360f",
    soldCount: 102,
    proteinPerServing: "25 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Gourmet Chocolate", "Creamy Vanilla"],
    sizes: [
      {
        id: "3.3lbs",
        label: "3.3Lbs",
        servings: 50,
        price: 3_000_000,
        compareAtPrice: 3_250_000,
        sku: "NB-WPI-33",
      },
      {
        id: "5lbs",
        label: "5Lbs",
        servings: 74,
        price: 3_650_000,
        compareAtPrice: 3_850_000,
        sku: "NB-WPI-50",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Định lượng 5Lbs (2,27kg) — 74 lần dùng. Sản phẩm được nhập khẩu chính hãng bởi Công ty TNHH Sports Plus Quốc Tế và phân phối bán lẻ tại WheyShop.",
    usage:
      "Pha 1 muỗng (30,41g) với 200–250 ml nước lọc lạnh, lắc đều 20 giây và dùng ngay sau buổi tập.",
    labelFacts: [
      { label: "Khẩu phần", value: "1 muỗng (30,41g) · 74 lần dùng" },
      { label: "Protein", value: "25 g Whey Protein Isolate" },
      { label: "Calo", value: "120 kcal" },
      { label: "Đường & Chất béo", value: "0 g đường · 0 g chất béo" },
      { label: "Carbohydrate & Natri", value: "2 g Carb · 95 mg Natri" },
    ],
  },
  {
    slug: "100-whey-gold-standard-5lbs",
    name: "100% Whey Gold Standard 5Lbs (2.3kg)",
    shortName: "ON Whey Gold Standard 5Lbs",
    brand: "Optimum Nutrition",
    origin: "Mỹ",
    category: "whey",
    artwork: "whey-tub",
    images: [
      "/products/100-whey-gold-standard-5lbs-2-3kg-13-2x-1.webp",
      "/products/100-whey-gold-standard-5lbs-2-3kg-13-2x-2.png",
      "/products/100-whey-gold-standard-5lbs-2-3kg-13-2x-3.jpg",
    ],
    accentColor: "#b91c1c",
    soldCount: 1280,
    proteinPerServing: "24 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: [
      "Double Rich Chocolate",
      "Extreme Milk Chocolate",
      "Cookies & Cream",
      "Delicious Strawberry",
      "French Vanilla Cream",
      "Vanilla Cream",
      "Mocha Capuchino",
      "Milk tea",
    ],
    sizes: [
      {
        id: "5lbs",
        label: "5Lbs (2.3kg)",
        servings: 73,
        price: 2_950_000,
        compareAtPrice: 3_500_000,
        sku: "ON-WGS-5LB",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Thương hiệu Optimum Nutrition (Mỹ), định lượng 5Lbs (~2,27kg). Dòng Whey Blend bán chạy hàng đầu thế giới, nhiều hương vị dễ uống.",
    usage:
      "Pha 1 muỗng với 200–250 ml nước mát hoặc sữa tươi không đường sau tập hoặc bữa phụ.",
    labelFacts: [
      { label: "Thương hiệu & Xuất xứ", value: "Optimum Nutrition · Mỹ" },
      { label: "Định lượng", value: "5Lbs (~2,27 kg) · khoảng 73 lần dùng" },
      { label: "Hàm lượng đạm", value: "24 g Whey Protein mỗi muỗng" },
    ],
  },
  {
    slug: "pvl-iso-gold",
    name: "PVL Iso Gold 4Lbs (1.81kg)",
    shortName: "PVL Iso Gold 4Lbs",
    brand: "PVL",
    origin: "Canada",
    category: "whey",
    artwork: "whey-tub",
    images: ["/products/pvl-iso-gold-4lbs-1-81kg-1.webp"],
    accentColor: "#b45309",
    soldCount: 380,
    proteinPerServing: "27 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: [
      "Iced Mocha Cappuccino",
      "Vanilla Milkshake",
      "Strawberry Milkshake",
      "Ice Cream Cookie Sandwich",
    ],
    sizes: [
      {
        id: "4lbs",
        label: "4Lbs (1.81kg)",
        servings: 54,
        price: 3_100_000,
        compareAtPrice: 3_550_000,
        sku: "PVL-ISOGOLD-4",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Thương hiệu PVL (Canada), định lượng 4Lbs (1,81kg). Whey Isolate bổ sung lợi khuẩn Bacillus subtilis DE111 hỗ trợ tiêu hoá êm bụng.",
    usage:
      "Pha 1 muỗng (33–34g) với 200 ml nước mát, lắc đều và uống ngay sau tập.",
    labelFacts: [
      { label: "Khẩu phần", value: "1 muỗng (33–34g) · 53–55 lần dùng" },
      { label: "Protein & Calo", value: "27 g protein · 120 kcal" },
      { label: "Carb · Đường · Béo", value: "1 g Carb · 1 g Đường · 1 g Béo" },
      { label: "Lợi khuẩn DE111", value: "1 tỷ CFU Bacillus subtilis DE111" },
      { label: "Khoáng chất", value: "150 mg Kali · 130 mg Canxi" },
    ],
  },
  {
    slug: "dymatize-iso-100-5lbs",
    name: "Dymatize ISO 100 5Lbs (71 Servings)",
    shortName: "Dymatize ISO 100 5Lbs",
    brand: "Dymatize",
    origin: "Mỹ",
    category: "whey",
    artwork: "whey-tub",
    images: [
      "/products/dymatize-iso-100-5lbs-71-servings-1.jpg",
      "/products/dymatize-iso-100-5lbs-71-servings-2.jpg",
      "/products/dymatize-iso-100-5lbs-71-servings-3.jpg",
    ],
    accentColor: "#0369a1",
    soldCount: 490,
    proteinPerServing: "25 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Gourmet Chocolate", "Gourmet Vanilla"],
    sizes: [
      {
        id: "5lbs",
        label: "5Lbs (71 lần)",
        servings: 71,
        price: 4_690_000,
        compareAtPrice: 4_990_000,
        sku: "DYM-ISO100-5LB",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Định lượng 5Lbs (2,27kg) — 71 lần dùng. Whey Protein Isolate thuỷ phân cao cấp, nhập khẩu bởi Công ty TNHH Sports Plus Quốc Tế và phân phối tại WheyShop.",
    usage:
      "Pha 1 muỗng (32g) với 200 ml nước lạnh, dùng ngay sau buổi tập để phục hồi nhanh.",
    labelFacts: [
      { label: "Khẩu phần", value: "1 muỗng (32g) · 71 lần dùng" },
      { label: "Protein", value: "25 g Hydrolyzed Whey Protein Isolate" },
      { label: "Xuất xứ", value: "Dymatize · Mỹ" },
    ],
  },
  {
    slug: "labrada-hydro-whey-4lbs",
    name: "Labrada Hydro Whey 100% Hydrolyzed Isolate 4lbs (45 serving)",
    shortName: "Labrada Hydro Whey 4lbs",
    brand: "Labrada",
    origin: "Mỹ",
    category: "whey",
    artwork: "whey-tub",
    images: [
      "/products/labrada-hydro-whey-100-hydrolyzed-isolate-4lbs-45-serving-1.jpg",
      "/products/labrada-hydro-whey-100-hydrolyzed-isolate-4lbs-45-serving-2.jpg",
    ],
    accentColor: "#334155",
    soldCount: 215,
    proteinPerServing: "30 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Chocolate", "Chocolate Peanut Butter", "Vanilla"],
    sizes: [
      {
        id: "4lbs",
        label: "4lbs (45 lần)",
        servings: 45,
        price: 3_650_000,
        compareAtPrice: 4_000_000,
        sku: "LAB-HYDRO-4LB",
      },
    ],
    availableBranches: ["hn", "dn", "hcm"],
    summary:
      "100% Hydrolyzed Whey Isolate giàu đạm (30g protein/muỗng), nhập khẩu chính hãng bởi Công ty TNHH Thương Mại BBT và phân phối bán lẻ tại WheyShop.",
    usage: "Pha 1 muỗng (39g) với 250 ml nước lọc lạnh sau tập luyện.",
    labelFacts: [
      { label: "Khẩu phần", value: "1 muỗng (39g) · 45 lần dùng" },
      { label: "Protein", value: "30 g Hydrolyzed Whey Isolate" },
      { label: "BCAA & Glutamine", value: "6 g BCAA · 4,5 g Glutamine" },
      {
        label: "Calo & Carb",
        value: "145 kcal · 4 g Carb · 1 g Đường (0 g bổ sung)",
      },
      { label: "Chất béo & Natri", value: "1 g chất béo · 160 mg Natri" },
    ],
  },
  {
    slug: "nutrex-creatine-hmb",
    name: "Nutrex Research Creatine + HMB (30 Servings)",
    shortName: "Nutrex Creatine + HMB",
    brand: "Nutrex",
    origin: "Mỹ",
    category: "creatine",
    artwork: "creatine-tub",
    accentColor: "#1f2937",
    soldCount: 415,
    hasShakerGift: false,
    perkBadge: "Tăng sức mạnh",
    flavors: ["Unflavored", "Fruit Punch"],
    sizes: [
      {
        id: "30srv",
        label: "30 lần dùng",
        servings: 30,
        price: 499_000,
        compareAtPrice: 590_000,
        sku: "NTX-CREHMB-30",
      },
    ],
    availableBranches: ["hn", "dn", "hcm"],
    summary:
      "Kết hợp 5 g Creatine Monohydrate cùng myHMB giúp cải thiện mức tạ, sức bền cơ và hạn chế dị hoá cơ bắp.",
    usage: "Pha 1 muỗng với 250 ml nước lọc, uống trước hoặc sau tập mỗi ngày.",
    labelFacts: [
      { label: "Số lần dùng", value: "30 lần dùng" },
      { label: "Creatine Monohydrate", value: "5 g mỗi muỗng" },
      { label: "Calcium HMB", value: "1,5 g myHMB mỗi muỗng" },
    ],
  },
  {
    slug: "ostrovit-vitamin-vit-min",
    name: "Ostrovit Vitamin Vit&Min (90 viên)",
    shortName: "Ostrovit Vit&Min",
    brand: "OstroVit",
    origin: "Ba Lan",
    category: "vitamin",
    artwork: "vitamin-jar",
    accentColor: "#15803d",
    soldCount: 1540,
    hasShakerGift: false,
    perkBadge: "Giá tốt mua kèm",
    flavors: ["Viên nén"],
    sizes: [
      {
        id: "90tabs",
        label: "90 viên",
        servings: 45,
        price: 250_000,
        compareAtPrice: 450_000,
        sku: "OST-VITMIN-90",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Tổ hợp hơn 20 vitamin và khoáng chất thiết yếu hằng ngày cho người tập luyện cường độ cao.",
    usage: "Uống 2 viên mỗi ngày ngay trước bữa sáng.",
    labelFacts: [
      { label: "Quy cách", value: "90 viên (45 ngày dùng)" },
      {
        label: "Thành phần chính",
        value: "Vitamin nhóm B, C, D3, E, Kẽm, Magie, Canxi, Sắt",
      },
      {
        label: "Lưu ý",
        value: "Thực phẩm bổ sung, không phải là thuốc chữa bệnh",
      },
    ],
  },
  {
    slug: "hop-dung-vitamin-wheyshop",
    name: "Hộp đựng Vitamin WheyShop 7 ngăn",
    shortName: "Hộp đựng Vitamin WheyShop",
    brand: "WheyShop",
    origin: "Việt Nam",
    category: "accessories",
    artwork: "pill-box",
    accentColor: "#fa4f26",
    soldCount: 890,
    hasShakerGift: false,
    flavors: ["Cam WheyShop"],
    sizes: [
      {
        id: "std",
        label: "Hộp 7 ngăn",
        price: 150_000,
        compareAtPrice: 190_000,
        sku: "WS-PILLBOX-01",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Hộp chia viên 7 ngăn gọn nhẹ bỏ túi tập, nhựa thực phẩm an toàn, nắp gài kín chống ẩm.",
    usage: "Vệ sinh khô ráo trước khi chia viên uống theo tuần.",
    labelFacts: [
      { label: "Chất liệu", value: "Nhựa PP an toàn thực phẩm, không BPA" },
      { label: "Số ngăn", value: "7 ngăn độc lập có nắp gài kín" },
    ],
  },
];

export const CART_UPSELL_SLUG = "ostrovit-vitamin-vit-min";

export const findProduct = (slug: string): Product | undefined =>
  PRODUCTS.find((product) => product.slug === slug);

export const findSize = (product: Product, sizeId?: string): ProductSize =>
  product.sizes.find((size) => size.id === sizeId) ??
  product.sizes[product.sizes.length - 1];
