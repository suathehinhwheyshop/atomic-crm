import { Plus, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { findSize, isClearanceProduct, type Product } from "./catalog";
import { discountPercent, formatVnd, pricePerServing } from "./format";
import { computeVipPrice } from "./loyalty";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { QuickAddSheet } from "./QuickAddSheet";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addItem } = useShop();
  const { loyalty } = useLoyalty();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const defaultSize = findSize(product);
  const isClearance = isClearanceProduct(product);
  const vipUnitPrice = computeVipPrice(
    defaultSize.price,
    isClearance,
    defaultSize.vipPrice,
  );
  const showVipPrice =
    loyalty.isVip && !isClearance && vipUnitPrice < defaultSize.price;
  const displayPrice = showVipPrice ? vipUnitPrice : defaultSize.price;
  const rawStrikePrice = showVipPrice
    ? defaultSize.price
    : defaultSize.compareAtPrice;
  const strikePrice =
    rawStrikePrice !== undefined && rawStrikePrice > displayPrice
      ? rawStrikePrice
      : undefined;
  const offPct = discountPercent(
    displayPrice,
    defaultSize.compareAtPrice !== undefined &&
      defaultSize.compareAtPrice > displayPrice
      ? defaultSize.compareAtPrice
      : strikePrice,
  );
  const perServing = pricePerServing(displayPrice, defaultSize.servings);
  const isPreorder = product.status === "preorder";

  const needsOptionSheet =
    product.sizes.length > 1 ||
    product.flavors.length > 0 ||
    product.gifts.length > 1;

  const handleQuickAdd = () => {
    if (needsOptionSheet) {
      setQuickAddOpen(true);
      return;
    }
    addItem({
      slug: product.slug,
      sizeId: defaultSize.id,
      flavor: "",
      gift: product.gifts[0]?.id ?? "none",
      productLabel: product.shortName,
    });
  };

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-card ${
        compact ? "w-[152px] min-w-[152px] flex-none snap-start" : ""
      }`}
    >
      <div className="relative flex aspect-square items-center justify-center border-b border-line/60 bg-white p-3">
        <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
          {offPct !== null && (
            <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10.5px] leading-none font-bold text-white">
              -{offPct}%
            </span>
          )}
          {isPreorder && (
            <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] leading-none font-bold text-ink">
              {shopMessages.card.preorderBadge}
            </span>
          )}
        </div>

        <Link
          to={`/san-pham/${product.slug}`}
          className="flex h-full w-full items-center justify-center overflow-hidden"
        >
          {product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading={compact ? "eager" : "lazy"}
              decoding="async"
              className="max-h-[90%] max-w-[90%] object-contain"
            />
          ) : (
            <ProductArtwork
              kind={product.artwork}
              accentColor={product.accentColor}
              label={product.name}
            />
          )}
        </Link>

        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`${shopMessages.card.quickAdd}: ${product.shortName}`}
          className={`absolute right-2 bottom-2 grid place-items-center rounded-full border border-line bg-card text-ink shadow-xs transition-transform active:scale-90 ${
            compact ? "h-7 w-7" : "h-8 w-8"
          }`}
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5">
        <span className="truncate text-[11px] leading-4 font-medium text-muted">
          {product.brand}
        </span>

        <Link
          to={`/san-pham/${product.slug}`}
          className="mt-0.5 line-clamp-2 h-[2.35rem] text-[13px] leading-snug font-semibold text-ink active:opacity-75"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex flex-col">
          {showVipPrice ? (
            <div className="flex items-center">
              <span className="vip-price-pill inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5">
                <strong className="text-[14px] leading-5 font-extrabold tracking-tight tabular-nums">
                  {formatVnd(displayPrice)}
                </strong>
                <span className="rounded bg-[#ffd86b]/20 px-1 py-0.5 text-[8.5px] leading-none font-extrabold tracking-wider text-[#ffe8a3]">
                  VIP
                </span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <strong className="text-[15px] leading-5 font-extrabold tracking-tight text-brand tabular-nums">
                {formatVnd(displayPrice)}
              </strong>
            </div>
          )}
          <span className="mt-0.5 min-h-[15px] text-[11px] leading-[15px] text-muted/80 tabular-nums">
            {strikePrice !== undefined && <s>{formatVnd(strikePrice)}</s>}
          </span>
        </div>

        <div className="mt-auto pt-1">
          <div className="flex min-h-[16px] flex-wrap items-center gap-x-1.5 text-[11px] leading-4 text-muted">
            {product.ratingAvg !== undefined &&
              (product.ratingCount ?? 0) > 0 && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  {product.ratingAvg.toFixed(1)}
                </span>
              )}
            {product.soldCount > 0 && (
              <span>{shopMessages.card.sold(product.soldCount)}</span>
            )}
          </div>

          {(perServing !== null ||
            (product.perkBadge !== undefined && !isPreorder)) && (
            <p className="mt-0.5 truncate text-[11px] leading-4 text-muted">
              {[
                perServing !== null
                  ? shopMessages.card.perServing(formatVnd(perServing))
                  : null,
                !isPreorder ? (product.perkBadge ?? null) : null,
              ]
                .filter((part): part is string => part !== null)
                .join(" · ")}
            </p>
          )}
        </div>
      </div>
      {quickAddOpen && (
        <QuickAddSheet
          product={product}
          onClose={() => setQuickAddOpen(false)}
        />
      )}
    </article>
  );
}
