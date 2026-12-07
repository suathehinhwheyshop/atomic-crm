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
      className={`relative flex flex-col rounded-xl border border-line bg-card p-2.5 shadow-2xs ${
        compact ? "w-41 shrink-0" : ""
      }`}
    >
      <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
        {offPct !== null && (
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10.5px] font-bold text-white">
            -{offPct}%
          </span>
        )}
        {isPreorder && (
          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-ink">
            {shopMessages.card.preorderBadge}
          </span>
        )}
      </div>

      <div className="relative">
        <Link
          to={`/san-pham/${product.slug}`}
          className="block aspect-square overflow-hidden rounded-lg bg-card"
        >
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-1"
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
          className="absolute right-1.5 bottom-1.5 grid h-8 w-8 place-items-center rounded-full bg-brand text-white shadow-sm active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      <Link
        to={`/san-pham/${product.slug}`}
        className="mt-2 line-clamp-2 min-h-[2.3rem] text-[13px] leading-snug font-semibold text-ink"
      >
        {product.name}
      </Link>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
        <strong className="text-[14.5px] font-extrabold text-brand-ink">
          {formatVnd(defaultSize.price)}
        </strong>
        {defaultSize.compareAtPrice !== undefined && (
          <s className="text-[11.5px] text-muted">
            {formatVnd(defaultSize.compareAtPrice)}
          </s>
        )}
      </div>

      {(product.soldCount > 0 ||
        (product.ratingCount ?? 0) > 0 ||
        perServing !== null) && (
        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-1.5 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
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
          </span>
          {perServing !== null && (
            <span>{shopMessages.card.perServing(formatVnd(perServing))}</span>
          )}
        </div>
      )}

      {product.perkBadge !== undefined && !isPreorder && (
        <div className="mt-1.5">
          <span className="inline-block rounded-md bg-brand-weak px-1.5 py-0.5 text-[10.5px] font-semibold text-brand-ink">
            {product.perkBadge}
          </span>
        </div>
      )}
    </article>
  );
}
