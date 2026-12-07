import { Plus } from "lucide-react";
import { Link } from "react-router";

import { findSize, type Product } from "./catalog";
import { discountPercent, formatVnd, pricePerServing } from "./format";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { useShop } from "./useShop";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useShop();
  const defaultSize = findSize(product);
  const offPct = discountPercent(defaultSize.price, defaultSize.compareAtPrice);
  const perServing = pricePerServing(defaultSize.price, defaultSize.servings);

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
    <article className="relative flex flex-col overflow-hidden rounded-xl bg-card p-2.5 shadow-[0_1px_2px_rgba(29,26,27,0.05),0_4px_12px_rgba(29,26,27,0.04)]">
      {offPct !== null && (
        <span className="absolute top-2 left-2 z-10 rounded-md bg-red-600 px-1.5 py-0.5 text-[11px] leading-none font-bold text-white">
          -{offPct}%
        </span>
      )}

      <div className="relative">
        <Link
          to={`/san-pham/${product.slug}`}
          className="block aspect-square overflow-hidden rounded-lg bg-white"
        >
          {product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain p-1.5"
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
          className="absolute right-1 bottom-1 grid h-7.5 w-7.5 place-items-center rounded-full bg-brand text-white shadow-sm transition-transform active:scale-90"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      <span className="mt-2 text-[11px] font-medium text-muted">
        {product.brand}
      </span>

      <Link
        to={`/san-pham/${product.slug}`}
        className="mt-0.5 line-clamp-2 min-h-[2.35rem] text-[13px] leading-snug font-semibold text-ink active:opacity-75"
      >
        {product.name}
      </Link>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
        <strong className="text-[15px] font-extrabold tracking-tight text-brand-ink">
          {formatVnd(defaultSize.price)}
        </strong>
        {defaultSize.compareAtPrice !== undefined && (
          <s className="text-[11.5px] text-muted">
            {formatVnd(defaultSize.compareAtPrice)}
          </s>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        {perServing !== null && (
          <span className="text-[11px] text-muted">
            {shopMessages.card.perServing(formatVnd(perServing))}
          </span>
        )}
        {product.perkBadge !== undefined && (
          <span className="rounded bg-brand-weak px-1.5 py-0.5 text-[10.5px] leading-none font-semibold text-brand-ink">
            {product.perkBadge}
          </span>
        )}
      </div>
    </article>
  );
}
