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

// Seed catalog taken from public wheyshop.vn figures verified on 2026-12-06
// (matching the Direction 1 UI specification). Replaced by Supabase rows once
// the owner's completed product workbook is imported.
export const PRODUCTS: readonly Product[] = [
  {
    slug: "nutrabio-whey-protein-isolate",
    name: "NutraBio Whey Protein Isolate 5Lbs (74 Servings)",
    shortName: "NutraBio Whey Isolate",
    brand: "NutraBio",
    origin: "Mỹ",
    category: "whey",
    artwork: "whey-tub",
    accentColor: "#c9360f",
    soldCount: 102,
    proteinPerServing: "25 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Gourmet Chocolate", "Creamy Vanilla", "Strawberry Ice Cream"],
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
      "100% Whey Protein Isolate tinh khiết, công khai minh bạch hàm lượng trên nhãn, không pha trộn đạm rẻ, hấp thu nhanh sau tập.",
    usage:
      "Pha 1 muỗng với 200–250 ml nước lọc lạnh, lắc đều 20 giây và dùng ngay sau buổi tập.",
    labelFacts: [
      { label: "Số lần dùng", value: "Khoảng 74 (bản 5Lbs) / 50 (bản 3.3Lbs)" },
      {
        label: "Nguồn đạm",
        value: "100% Whey Protein Isolate, 25 g protein/muỗng",
      },
      { label: "Amino acid mỗi muỗng", value: "5,3 g BCAA · 11,7 g EAA" },
      {
        label: "Đường & Lactose",
        value: "0 g đường bổ sung · lọc sạch lactose",
      },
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
    accentColor: "#b45309",
    soldCount: 380,
    proteinPerServing: "27 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Triple Milk Chocolate", "Ice Cream Sandwich", "Banana Cream"],
    sizes: [
      {
        id: "4lbs",
        label: "4Lbs",
        servings: 67,
        price: 3_100_000,
        compareAtPrice: 3_550_000,
        sku: "PVL-ISOGOLD-4",
      },
    ],
    availableBranches: ["hn", "dn", "hcm"],
    summary:
      "Whey Isolate cao cấp bổ sung men tiêu hoá và lợi khuẩn, dễ uống, vị đậm, hỗ trợ phục hồi cơ bắp nhanh.",
    usage:
      "Pha 1 muỗng với 200 ml nước mát hoặc sữa tươi không đường sau khi tập.",
    labelFacts: [
      { label: "Số lần dùng", value: "67 lần dùng (1,81 kg)" },
      { label: "Hàm lượng đạm", value: "27 g protein mỗi muỗng" },
      { label: "BCAA tự nhiên", value: "6 g BCAA mỗi lần dùng" },
      { label: "Tiêu hoá", value: "Bổ sung enzyme và probiotic DE111" },
    ],
  },
  {
    slug: "biox-power-whey-complex",
    name: "BioX Power Whey Complex 4Lbs (1.8kg)",
    shortName: "BioX Power Whey 4Lbs",
    brand: "BioX",
    origin: "Canada",
    category: "whey",
    artwork: "whey-tub",
    accentColor: "#1d4ed8",
    soldCount: 1062,
    proteinPerServing: "27 g protein mỗi muỗng",
    hasShakerGift: true,
    perkBadge: "Tặng bình lắc",
    flavors: ["Chocolate Peanut", "French Vanilla", "Chocolate Mint"],
    sizes: [
      {
        id: "4lbs",
        label: "4Lbs",
        servings: 51,
        price: 2_190_000,
        compareAtPrice: 2_550_000,
        sku: "BIOX-PWC-4",
      },
    ],
    availableBranches: ["hn", "vinh", "dn", "hcm"],
    summary:
      "Phối hợp 3 nguồn Whey (Isolate, Concentrate, Hydrolyzed), tối ưu chi phí cho người tập đều đặn hằng ngày.",
    usage:
      "Pha 1 muỗng với 220 ml nước lạnh, dùng buổi sáng hoặc ngay sau buổi tập.",
    labelFacts: [
      { label: "Số lần dùng", value: "51 lần dùng (1,8 kg)" },
      { label: "Hàm lượng đạm", value: "27 g protein mỗi muỗng" },
      {
        label: "Nguồn đạm",
        value: "3-Whey Matrix (Concentrate, Isolate, Hydrolyzed)",
      },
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
    slug: "now-magnesium-glycinate",
    name: "NOW Magnesium Glycinate 200 mg (180 viên)",
    shortName: "NOW Magnesium Glycinate",
    brand: "NOW Foods",
    origin: "Mỹ",
    category: "vitamin",
    artwork: "vitamin-jar",
    accentColor: "#d97706",
    soldCount: 628,
    hasShakerGift: false,
    perkBadge: "Ngủ sâu · thư giãn cơ",
    flavors: ["Viên nén"],
    sizes: [
      {
        id: "180tabs",
        label: "180 viên",
        servings: 90,
        price: 750_000,
        compareAtPrice: 820_000,
        sku: "NOW-MAGGLY-180",
      },
    ],
    availableBranches: ["hn", "vinh", "hcm"],
    summary:
      "Magie dạng chelate bisglycinate dễ hấp thu, êm bụng, hỗ trợ thư giãn thần kinh – cơ bắp và giấc ngủ ban đêm.",
    usage: "Uống 2 viên mỗi ngày sau bữa tối khoảng 30 phút.",
    labelFacts: [
      { label: "Quy cách", value: "180 viên (90 lần dùng)" },
      {
        label: "Hàm lượng",
        value: "200 mg Magnesium (từ 2.000 mg Magnesium Bisglycinate)",
      },
      {
        label: "Lưu ý",
        value: "Thực phẩm bổ sung, không phải là thuốc chữa bệnh",
      },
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
