import { Gift, X } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

import {
  findSize,
  isClearanceProduct,
  isFlavorOutOfStock,
  isFlavorPreorder,
  type Product,
} from "./catalog";
import { formatVnd } from "./format";
import { computeVipPrice } from "./loyalty";
import { shopMessages } from "./messages";
import { ProductArtwork } from "./ProductArtwork";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

interface QuickAddSheetProps {
  product: Product;
  onClose: () => void;
}

export function QuickAddSheet({ product, onClose }: QuickAddSheetProps) {
  const { addItem } = useShop();
  const { loyalty } = useLoyalty();
  const defaultSize = findSize(product);

  const inStockFlavors = product.flavors.filter(
    (flavor) => !isFlavorOutOfStock(product, flavor),
  );

  const [selectedSizeId, setSelectedSizeId] = useState(defaultSize.id);
  const [selectedFlavor, setSelectedFlavor] = useState(() =>
    inStockFlavors.length === 1 ? inStockFlavors[0] : "",
  );
  const [giftChoice, setGiftChoice] = useState<string>(
    () => product.gifts[0]?.id ?? "none",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeSize =
    product.sizes.find((size) => size.id === selectedSizeId) ?? defaultSize;
  const isClearance = isClearanceProduct(product);
  const vipUnitPrice = computeVipPrice(
    activeSize.price,
    isClearance,
    activeSize.vipPrice,
  );
  const showVipPrice =
    loyalty.isVip && !isClearance && vipUnitPrice < activeSize.price;
  const displayPrice = showVipPrice ? vipUnitPrice : activeSize.price;

  const needsFlavor = product.flavors.length > 0 && inStockFlavors.length > 1;
  const allFlavorsOutOfStock =
    product.flavors.length > 0 && inStockFlavors.length === 0;

  const handleConfirm = () => {
    if (allFlavorsOutOfStock) {
      setErrorMessage("Sản phẩm hiện đã hết tất cả hương vị.");
      return;
    }
    if (needsFlavor && !selectedFlavor) {
      setErrorMessage("Vui lòng chọn hương vị trước khi thêm vào giỏ.");
      return;
    }

    addItem({
      slug: product.slug,
      sizeId: activeSize.id,
      flavor: selectedFlavor,
      gift: product.gifts.length > 0 ? giftChoice : "none",
      productLabel: product.shortName,
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Chọn phân loại: ${product.shortName}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[85vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-card px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex items-start gap-3 border-b border-line pb-3">
          <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white p-1.5">
            {product.images.length > 0 ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <ProductArtwork
                kind={product.artwork}
                accentColor={product.accentColor}
                label={product.name}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[13.5px] leading-snug font-bold text-ink">
              {product.name}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              {showVipPrice ? (
                <>
                  <span className="vip-price-pill inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-extrabold tabular-nums">
                    {formatVnd(displayPrice)}
                    <span className="text-[9px] font-extrabold text-[#ffe8a3]">
                      VIP
                    </span>
                  </span>
                  <s className="text-xs text-muted tabular-nums">
                    {formatVnd(activeSize.price)}
                  </s>
                </>
              ) : (
                <strong className="text-base font-extrabold text-brand tabular-nums">
                  {formatVnd(displayPrice)}
                </strong>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {product.sizes.length > 1 && (
          <div className="mt-3.5">
            <strong className="block text-xs text-ink">
              {shopMessages.product.sizeHeading}
            </strong>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const isSelected = size.id === activeSize.id;
                const vipPrice = computeVipPrice(
                  size.price,
                  isClearance,
                  size.vipPrice,
                );
                const price =
                  loyalty.isVip && !isClearance && vipPrice < size.price
                    ? vipPrice
                    : size.price;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => {
                      setSelectedSizeId(size.id);
                      setErrorMessage(null);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                      isSelected
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-card text-ink"
                    }`}
                  >
                    <span>{size.label}</span>
                    <span
                      className={`ml-1.5 tabular-nums ${
                        isSelected ? "text-white/85" : "text-brand"
                      }`}
                    >
                      {formatVnd(price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {product.flavors.length > 0 && (
          <div className="mt-3.5">
            <div className="flex items-center justify-between">
              <strong className="text-xs text-ink">
                {shopMessages.product.flavorHeading}
              </strong>
              {needsFlavor && !selectedFlavor && (
                <span className="text-[11px] font-semibold text-brand-ink">
                  Bắt buộc chọn
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.flavors.map((flavor) => {
                const isOos = isFlavorOutOfStock(product, flavor);
                const isSelected = !isOos && flavor === selectedFlavor;
                const flavorPreorder =
                  !isOos && isFlavorPreorder(product, flavor);
                return (
                  <button
                    key={flavor}
                    type="button"
                    disabled={isOos}
                    onClick={() => {
                      setSelectedFlavor(flavor);
                      setErrorMessage(null);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isOos
                        ? "cursor-not-allowed border-line/60 bg-paper text-muted/60 line-through"
                        : isSelected
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-card text-ink"
                    }`}
                  >
                    {flavor}
                    {isOos && " (Hết hàng)"}
                    {flavorPreorder &&
                      ` (${shopMessages.product.preorderBadge})`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {product.gifts.length > 0 && (
          <div className="mt-3.5">
            <strong className="flex items-center gap-1.5 text-xs text-ink">
              <Gift className="h-3.5 w-3.5 text-brand" />
              {product.gifts.length > 1
                ? `${shopMessages.product.giftHeading} (chọn 1)`
                : "Ưu đãi kèm theo"}
            </strong>
            <div
              role="radiogroup"
              aria-label={shopMessages.product.giftHeading}
              className={`mt-2 grid gap-2 text-xs ${
                product.gifts.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {product.gifts.map((gift) => {
                const isSelected = gift.id === giftChoice;
                return (
                  <button
                    key={gift.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setGiftChoice(gift.id);
                      setErrorMessage(null);
                    }}
                    className={`rounded-xl border p-2.5 text-left ${
                      isSelected
                        ? "border-brand bg-brand-weak/55"
                        : "border-line bg-card"
                    }`}
                  >
                    <strong className="block text-[12.5px] text-ink">
                      {gift.name}
                    </strong>
                    <span
                      className={`mt-0.5 block text-[11px] ${
                        gift.type === "giam_tien"
                          ? "font-semibold text-good"
                          : "text-muted"
                      }`}
                    >
                      {gift.type === "tang_qua"
                        ? `Trị giá ${formatVnd(gift.value)}`
                        : `Giảm ${formatVnd(gift.value)} / sản phẩm`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-brand-weak px-3 py-2 text-xs font-semibold text-brand-ink"
          >
            {errorMessage}
          </p>
        )}

        <button
          type="button"
          disabled={allFlavorsOutOfStock}
          onClick={handleConfirm}
          className="mt-4 w-full rounded-xl bg-brand py-3 text-sm font-bold text-white active:opacity-85 disabled:opacity-50"
        >
          {allFlavorsOutOfStock ? "Hết hàng" : shopMessages.product.addToCart}
        </button>
      </div>
    </div>,
    document.body,
  );
}
