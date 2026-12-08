import {
  Check,
  Coins,
  Crown,
  Gift,
  Search,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { ENABLE_VIP_PRICING } from "../config";
import {
  CATEGORIES,
  COUPON_WSGG30,
  DEALS_SECTION_ORDER,
  HOMEPAGE_DATA,
  HOME_SECTION_ORDER,
  MAIN_PRODUCTS_COUNT,
  POPULAR_SEARCH_TERMS,
  PRODUCTS,
  findSize,
  isClearanceProduct,
  matchesProductQuery,
  productsByIds,
  type HomeSectionKey,
} from "./catalog";
import { formatVnd } from "./format";
import {
  VIP_MONTHLY_VOUCHER,
  VIP_SPEND_THRESHOLD,
  computeVipPrice,
} from "./loyalty";
import { CheckinWidget, VipStrip } from "./LoyaltyWidgets";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";
import { ShopShell } from "./ShopShell";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

const BANNER_AUTO_MS = 4000;

function secondsUntilEndOfDay(): number {
  const now = new Date();
  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
  );
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

function FlashSaleCountdown() {
  const [remaining, setRemaining] = useState(secondsUntilEndOfDay);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(secondsUntilEndOfDay());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(remaining / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");

  return (
    <span
      aria-label={`Kết thúc sau ${hours} giờ ${minutes} phút ${seconds} giây`}
      className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-ink tabular-nums"
    >
      <span className="rounded-md bg-ink px-1.5 py-0.5 leading-none text-white">
        {hours}
      </span>
      <span aria-hidden="true">:</span>
      <span className="rounded-md bg-ink px-1.5 py-0.5 leading-none text-white">
        {minutes}
      </span>
      <span aria-hidden="true">:</span>
      <span className="rounded-md bg-brand px-1.5 py-0.5 leading-none text-white">
        {seconds}
      </span>
    </span>
  );
}

function BannerSlider() {
  const banners = HOMEPAGE_DATA.banners;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % banners.length;
        const el = scrollerRef.current;
        if (el !== null && el.clientWidth > 0) {
          el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
        }
        return next;
      });
    }, BANNER_AUTO_MS);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (el === null || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIdx && idx >= 0 && idx < banners.length) {
      setActiveIdx(idx);
    }
  };

  const jumpTo = (idx: number) => {
    setActiveIdx(idx);
    const el = scrollerRef.current;
    if (el !== null && el.clientWidth > 0) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };

  return (
    <section aria-label="Banner" className="bg-card pt-2.5 pb-1">
      <div className="relative mx-3.5 overflow-hidden rounded-2xl">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        >
          {banners.map((banner) => {
            const img = (
              <img
                src={banner.image}
                alt={banner.alt}
                className="block aspect-[720/341] w-full object-cover"
              />
            );
            return (
              <div key={banner.order} className="w-full flex-none snap-center">
                {banner.to !== null ? (
                  <Link to={banner.to} className="block">
                    {img}
                  </Link>
                ) : (
                  img
                )}
              </div>
            );
          })}
        </div>

        {banners.length > 1 && (
          <div className="absolute right-0 bottom-2 left-0 flex justify-center gap-1.5">
            {banners.map((banner, idx) => (
              <button
                key={banner.order}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-label={`Banner ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIdx
                    ? "w-4 bg-white shadow-xs"
                    : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ProductShelf({ sectionKey }: { sectionKey: HomeSectionKey }) {
  const section = HOMEPAGE_DATA.sections[sectionKey];
  const items = productsByIds(section.ids);
  if (items.length === 0) return null;
  const isFlashSale = sectionKey === "flash_sale";

  return (
    <section className="pt-4">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="inline-flex items-center gap-1 text-[15.5px] font-extrabold tracking-tight text-ink">
            {isFlashSale && (
              <Zap className="h-4 w-4 shrink-0 fill-brand text-brand" />
            )}
            <span>{section.title}</span>
          </h2>
          {isFlashSale && <FlashSaleCountdown />}
        </div>
        <Link
          to={`/danh-muc?section=${sectionKey}`}
          className="shrink-0 text-xs font-semibold text-brand-ink"
        >
          {shopMessages.sections.seeAll} ({items.length})
        </Link>
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pb-1">
        {items.slice(0, 12).map((product) => (
          <ProductCard key={product.slug} product={product} compact />
        ))}
      </div>
    </section>
  );
}

function DealsVoucherShowcase({
  isCouponSaved,
  onSaveWsgg30,
}: {
  isCouponSaved: boolean;
  onSaveWsgg30: () => void;
}) {
  const {
    loyalty,
    isVipVoucherClaimedThisMonth,
    openVipSheet,
    claimVipMonthlyVoucher,
  } = useLoyalty();

  return (
    <section aria-label="Voucher giảm giá" className="px-3.5 pt-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-ink">
            <Ticket className="h-5 w-5 text-brand" />
            {shopMessages.sections.dealsTitle}
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            {shopMessages.sections.dealsSubtitle}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {ENABLE_VIP_PRICING && (
          <article className="vip-surface flex items-stretch overflow-hidden rounded-2xl text-white">
            <div className="voucher-stub relative flex w-24 shrink-0 flex-col items-center justify-center bg-black/35 px-2 py-3 text-center">
              <Crown className="vip-gold-text h-4 w-4" />
              <strong className="vip-gold-text mt-1 text-sm leading-none font-extrabold tabular-nums">
                {formatVnd(VIP_MONTHLY_VOUCHER.discount)}
              </strong>
              <span className="mt-1 rounded-full bg-[#ffd86b]/20 px-2 py-0.5 text-[9px] font-extrabold text-[#ffe8a3]">
                VIP THÁNG
              </span>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 py-3 pr-3 pl-4">
              <div className="min-w-0 text-xs">
                <strong className="vip-gold-text block text-[13.5px] font-extrabold">
                  Voucher VIP giảm {formatVnd(VIP_MONTHLY_VOUCHER.discount)}
                </strong>
                <p className="mt-0.5 text-[11px] text-white/80">
                  Đơn từ {formatVnd(VIP_MONTHLY_VOUCHER.minSubtotal)} · 1 lần
                  mỗi tháng
                </p>
                <span className="mt-1 inline-block text-[10px] text-white/65">
                  Khách tích lũy từ {formatVnd(VIP_SPEND_THRESHOLD)}
                </span>
              </div>
              {loyalty.isVip ? (
                <button
                  type="button"
                  onClick={claimVipMonthlyVoucher}
                  disabled={isVipVoucherClaimedThisMonth}
                  className="vip-btn-gold inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold active:opacity-90 disabled:opacity-75"
                >
                  {isVipVoucherClaimedThisMonth && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  {isVipVoucherClaimedThisMonth ? "Đã lưu" : "Lưu mã"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openVipSheet}
                  className="vip-btn-gold shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold active:opacity-90"
                >
                  Mở VIP
                </button>
              )}
            </div>
          </article>
        )}

        {/* Voucher 1: WSGG30 */}
        <article className="flex items-stretch overflow-hidden rounded-2xl border border-[#ffd8cb] bg-card shadow-2xs">
          <div className="voucher-stub relative flex w-24 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[#e03812] to-brand px-2 py-3 text-center text-white">
            <span className="text-[10px] font-bold tracking-wider uppercase opacity-90">
              Mã giảm
            </span>
            <strong className="mt-0.5 text-base leading-none font-extrabold tabular-nums">
              30.000đ
            </strong>
            <span className="mt-1 rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold">
              {COUPON_WSGG30.code}
            </span>
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 py-3 pr-3 pl-4">
            <div className="min-w-0 text-xs">
              <strong className="block text-[13.5px] font-extrabold text-ink">
                Giảm 30.000đ mã {COUPON_WSGG30.code}
              </strong>
              <p className="mt-0.5 text-[11.5px] text-muted">
                Đơn từ 1.000.000đ · Cộng dồn Giá VIP
              </p>
              <span className="mt-1 inline-block rounded-md bg-brand-weak px-1.5 py-0.5 text-[10px] font-bold text-brand-ink">
                Áp tự động trong giỏ
              </span>
            </div>
            <button
              type="button"
              onClick={onSaveWsgg30}
              disabled={isCouponSaved}
              className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold active:opacity-85 ${
                isCouponSaved ? "bg-good-weak text-good" : "bg-ink text-white"
              }`}
            >
              {isCouponSaved && <Check className="h-3.5 w-3.5" />}
              {isCouponSaved
                ? shopMessages.coupon.savedButton
                : shopMessages.coupon.saveButton}
            </button>
          </div>
        </article>

        {/* Voucher 2: No-gift 30.000đ */}
        <article className="flex items-stretch overflow-hidden rounded-2xl border border-[#cde7d5] bg-card shadow-2xs">
          <div className="voucher-stub relative flex w-24 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[#14532d] to-[#1d7a46] px-2 py-3 text-center text-white">
            <Gift className="h-4 w-4 opacity-90" />
            <strong className="mt-1 text-base leading-none font-extrabold tabular-nums">
              30.000đ
            </strong>
            <span className="mt-1 text-[9.5px] font-semibold opacity-90">
              Không lấy quà
            </span>
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 py-3 pr-3 pl-4">
            <div className="min-w-0 text-xs">
              <strong className="block text-[13.5px] font-extrabold text-ink">
                Đổi quà bình lắc lấy -30.000đ
              </strong>
              <p className="mt-0.5 text-[11.5px] text-muted">
                Áp cho sản phẩm có tặng bình lắc · Chọn ngay ở trang sản phẩm
              </p>
            </div>
            <Link
              to="/danh-muc?cat=whey"
              className="shrink-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-bold text-ink active:opacity-80"
            >
              Chọn mua
            </Link>
          </div>
        </article>

        {/* Voucher 3: Loyalty Points up to 100.000đ */}
        <article className="flex items-stretch overflow-hidden rounded-2xl border border-[#e6d2a4] bg-card shadow-2xs">
          <div className="voucher-stub vip-surface relative flex w-24 shrink-0 flex-col items-center justify-center rounded-none border-0 px-2 py-3 text-center text-white shadow-none">
            <Coins className="vip-gold-text h-4 w-4" />
            <strong className="vip-gold-text mt-1 text-sm leading-none font-extrabold tabular-nums">
              100.000đ
            </strong>
            <span className="mt-1 text-[9.5px] font-semibold text-white/80">
              Đổi điểm
            </span>
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 py-3 pr-3 pl-4">
            <div className="min-w-0 text-xs">
              <strong className="block text-[13.5px] font-extrabold text-ink">
                Trừ điểm WheyShop tới 10%
              </strong>
              <p className="mt-0.5 text-[11.5px] text-muted">
                1 điểm = 1đ · Tối đa 100.000đ cho đơn từ 1.000.000đ
              </p>
            </div>
            <Link
              to="/don-hang"
              className="vip-btn-gold shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold active:opacity-90"
            >
              Mở Ví
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}

export function HomePage({ dealsOnly = false }: { dealsOnly?: boolean }) {
  const { cart, summary, saveWsgg30 } = useShop();
  const { loyalty } = useLoyalty();
  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isCouponSaved = cart.savedCoupon === COUPON_WSGG30.code;

  useEffect(() => {
    if (!isSearchFocused) return undefined;
    const handleOutside = (event: MouseEvent) => {
      if (
        searchWrapRef.current !== null &&
        !searchWrapRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isSearchFocused]);

  const trimmedQuery = query.trim();
  const instantMatches = useMemo(() => {
    if (trimmedQuery.length < 2) return [];
    return PRODUCTS.filter((product) =>
      matchesProductQuery(product, trimmedQuery),
    )
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 5);
  }, [trimmedQuery]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setIsSearchFocused(false);
    navigate(
      trimmedQuery.length > 0
        ? `/danh-muc?q=${encodeURIComponent(trimmedQuery)}`
        : "/danh-muc",
    );
  };

  const handleQuickTerm = (term: string) => {
    setQuery(term);
    setIsSearchFocused(false);
    navigate(`/danh-muc?q=${encodeURIComponent(term)}`);
  };

  const homeCategories = CATEGORIES.filter((cat) => cat.id !== "all");
  const sectionOrder = dealsOnly ? DEALS_SECTION_ORDER : HOME_SECTION_ORDER;

  return (
    <ShopShell>
      <header className="sticky top-0 z-30 border-b border-line bg-card">
        <div ref={searchWrapRef} className="relative">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5">
            <Link to="/" className="shrink-0">
              <img
                src="/logo.png"
                alt={shopMessages.brand}
                className="h-9 w-9 rounded-full object-cover"
              />
            </Link>

            <form
              onSubmit={handleSearch}
              onClick={() => inputRef.current?.focus()}
              className="flex h-10 flex-1 items-center rounded-xl border border-line bg-paper pr-1 pl-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"
            >
              <input
                ref={inputRef}
                type="search"
                enterKeyHint="search"
                value={query}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setIsSearchFocused(true);
                }}
                placeholder={shopMessages.searchPlaceholder}
                aria-label={shopMessages.searchPlaceholder}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-[14px] placeholder:text-muted focus:outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Xóa từ khóa"
                  className="mr-1 grid h-6 w-6 place-items-center rounded-full text-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                onClick={(event) => event.stopPropagation()}
                aria-label={shopMessages.searchButtonLabel}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-white active:opacity-85"
              >
                <Search className="h-4 w-4" />
              </button>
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

          {/* Instant search dropdown: popular terms + live product suggestions */}
          {isSearchFocused && (
            <div className="absolute right-0 left-0 z-40 border-t border-b border-line bg-card px-3.5 py-3 shadow-lg">
              {trimmedQuery.length < 2 ? (
                <div>
                  <span className="text-[11px] font-bold tracking-wide text-muted uppercase">
                    Tìm kiếm phổ biến
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {POPULAR_SEARCH_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleQuickTerm(term)}
                        className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink active:bg-line"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : instantMatches.length === 0 ? (
                <p className="text-xs text-muted">
                  Không tìm thấy sản phẩm cho &ldquo;{trimmedQuery}&rdquo;. Thử
                  từ khóa ngắn hơn như Whey, Creatine, Omega-3…
                </p>
              ) : (
                <div className="space-y-1">
                  {instantMatches.map((product) => {
                    const size = findSize(product);
                    const isClearance = isClearanceProduct(product);
                    const vipPrice = computeVipPrice(
                      size.price,
                      isClearance,
                      size.vipPrice,
                    );
                    const showVip =
                      loyalty.isVip && !isClearance && vipPrice < size.price;
                    const price = showVip ? vipPrice : size.price;
                    return (
                      <Link
                        key={product.slug}
                        to={`/san-pham/${product.slug}`}
                        onClick={() => setIsSearchFocused(false)}
                        className="flex items-center gap-2.5 rounded-xl p-1.5 active:bg-paper"
                      >
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line/70 bg-white p-0.5">
                          {product.images[0] !== undefined && (
                            <img
                              src={product.images[0]}
                              alt=""
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <strong className="block truncate text-xs font-semibold text-ink">
                            {product.name}
                          </strong>
                          {showVip ? (
                            <span className="vip-price-pill mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px]">
                              <strong className="font-extrabold tabular-nums">
                                {formatVnd(price)}
                              </strong>
                              <span className="text-[8.5px] font-extrabold text-[#ffe8a3]">
                                VIP
                              </span>
                            </span>
                          ) : (
                            <strong className="text-[11.5px] font-extrabold text-brand tabular-nums">
                              {formatVnd(price)}
                            </strong>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleQuickTerm(trimmedQuery)}
                    className="mt-1 w-full rounded-xl bg-paper py-2 text-center text-xs font-bold text-brand-ink"
                  >
                    Xem tất cả kết quả cho &ldquo;{trimmedQuery}&rdquo; →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 px-3.5 pb-2 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1 font-semibold text-good">
            <ShieldCheck className="h-3.5 w-3.5" />
            {shopMessages.strip.authentic}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <Truck className="h-3.5 w-3.5 text-brand-ink" />
            {shopMessages.strip.freeship}
          </span>
        </div>
      </header>

      {!dealsOnly && (
        <>
          <BannerSlider />

          <section
            aria-label={shopMessages.sections.categories}
            className="bg-card px-3.5 pt-3 pb-4"
          >
            <div className="grid grid-cols-5 gap-x-2 gap-y-3">
              {homeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/danh-muc?cat=${cat.id}`}
                  className="flex flex-col items-center text-center text-[11px] font-medium text-ink active:opacity-75"
                >
                  <div className="mb-1.5 aspect-square w-full overflow-hidden rounded-2xl border border-line/80 bg-white p-1 shadow-2xs">
                    <img
                      src={`/category-icons/${cat.id}-192.webp`}
                      alt={cat.label}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="line-clamp-2 leading-tight">
                    {cat.label}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <CheckinWidget />
          <VipStrip />

          <section className="mx-3.5 mt-3 flex items-stretch overflow-hidden rounded-xl border border-line bg-card">
            <div className="coupon-cut relative grid w-12 shrink-0 place-items-center bg-brand text-xs font-extrabold text-white">
              -30K
            </div>
            <div className="flex-1 py-2.5 pr-2 pl-3.5 text-xs">
              <strong className="block text-[13px] text-ink">
                Mã {COUPON_WSGG30.code}{" "}
                <span className="font-normal text-muted">
                  · Đơn từ 1.000.000đ
                </span>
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
        </>
      )}

      {dealsOnly && (
        <DealsVoucherShowcase
          isCouponSaved={isCouponSaved}
          onSaveWsgg30={saveWsgg30}
        />
      )}

      {sectionOrder.map((key) => (
        <ProductShelf key={key} sectionKey={key} />
      ))}

      {!dealsOnly && (
        <div className="px-3.5 pt-5">
          <Link
            to="/danh-muc?cat=all"
            className="block rounded-xl border border-line bg-card py-3 text-center text-xs font-bold text-ink active:opacity-80"
          >
            Xem tất cả {MAIN_PRODUCTS_COUNT} sản phẩm →
          </Link>
        </div>
      )}
    </ShopShell>
  );
}
