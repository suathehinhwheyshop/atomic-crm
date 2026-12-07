import { Plus, Star } from "lucide-react";
import { Link } from "react-router";

import { findSize, type Product } from "./catalog";
import { discountPercent, formatVnd, pricePerServing } from "./format";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { useShop } from "./useShop";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addItem } = useShop();
  const defaultSize = findSize(product);
  const offPct = discountPercent(defaultSize.price, defaultSize.compareAtPrice);
  const perServing = pricePerServing(defaultSize.price, defaultSize.servings);
  const isPreorder = product.status === "preorder";

  const handleQuickAdd = () => {
    addItem({
      slug: product.slug,
      sizeId: defaultSize.id,
      flavor: product.flavors[0] ?? "",
      gift: product.hasShakerGift ? "shaker" : "none",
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
        <span className="truncate text-[11px] font-medium text-muted">
          {product.brand}
        </span>

        <Link
          to={`/san-pham/${product.slug}`}
          className="mt-0.5 line-clamp-2 min-h-[2.35rem] text-[13px] leading-snug font-semibold text-ink active:opacity-75"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-1.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <strong className="text-[14.5px] font-extrabold tracking-tight text-brand">
              {formatVnd(defaultSize.price)}
            </strong>
            {defaultSize.compareAtPrice !== undefined && (
              <s className="text-[11px] text-muted/80">
                {formatVnd(defaultSize.compareAtPrice)}
              </s>
            )}
          </div>

          {(product.soldCount > 0 || (product.ratingCount ?? 0) > 0) && (
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted">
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
          )}

          {(perServing !== null ||
            (product.perkBadge !== undefined && !isPreorder)) && (
            <p className="mt-0.5 truncate text-[11px] text-muted">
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
    </article>
  );
}
