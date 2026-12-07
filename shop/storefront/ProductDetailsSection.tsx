import { Check, ChevronDown, FileCheck2, Star } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router";
import * as z from "zod/mini";

import { productsByIds, type LabelFact, type Product } from "./catalog";
import { shopMessages } from "./messages";
import { ProductCard } from "./ProductCard";

const ALLOWED_IMAGE_PREFIX = "https://bizweb.dktcdn.net/";

const imageItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
});

const factItemSchema = z.object({
  label: z.string(),
  value: z.string(),
});

const faqItemSchema = z.object({
  q: z.string(),
  a: z.string(),
});

const textSegmentSchema = z.object({
  text: z.string(),
  to: z.optional(z.string()),
});

const contentBlockSchema = z.union([
  z.object({ type: z.literal("heading"), text: z.string() }),
  z.object({
    type: z.literal("paragraph"),
    segments: z.array(textSegmentSchema),
  }),
  z.object({
    type: z.literal("list"),
    items: z.array(z.array(textSegmentSchema)),
  }),
  z.object({ type: z.literal("image"), src: z.string(), alt: z.string() }),
]);

const reviewItemSchema = z.object({
  date: z.string(),
  author: z.string(),
  stars: z.number(),
  text: z.string(),
  reply: z.string(),
  badge: z.string(),
  images: z.array(z.string()),
});

const productDetailSchema = z.object({
  slug: z.string(),
  services: z.array(z.string()),
  infographics: z.array(imageItemSchema),
  labTests: z.array(imageItemSchema),
  facts: z.array(factItemSchema),
  specs: z.array(factItemSchema),
  blocks: z.array(contentBlockSchema),
  faqs: z.array(faqItemSchema),
  reviews: z.object({
    avg: z.number(),
    count: z.number(),
    items: z.array(reviewItemSchema),
  }),
  relatedSlugs: z.array(z.string()),
});

type ProductDetail = z.infer<typeof productDetailSchema>;
type TextSegment = z.infer<typeof textSegmentSchema>;

const isSafeImageUrl = (src: string): boolean =>
  src.startsWith(ALLOWED_IMAGE_PREFIX);

const isSafeInternalPath = (to?: string): to is string =>
  to !== undefined && to.startsWith("/san-pham/");

const isHighlightedFactRow = (label: string): boolean => {
  const lower = label.trim().toLowerCase();
  return lower === "protein" || lower === "giá mỗi lần dùng";
};

const isNutritionHeading = (text: string): boolean =>
  text.toLowerCase().includes("thành phần");

const COLLAPSED_BLOCK_LIMIT = 6;
const INITIAL_REVIEWS_LIMIT = 5;

function RichSegments({ segments }: { segments: readonly TextSegment[] }) {
  return (
    <>
      {segments.map((seg, idx) =>
        isSafeInternalPath(seg.to) ? (
          <Link
            key={idx}
            to={seg.to}
            className="font-semibold text-brand-ink underline underline-offset-2"
          >
            {seg.text}
          </Link>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  );
}

function NutritionFactsTable({ facts }: { facts: readonly LabelFact[] }) {
  if (facts.length === 0) return null;
  return (
    <table className="my-2 w-full border-collapse overflow-hidden rounded-xl border border-line text-xs">
      <tbody className="divide-y divide-line">
        {facts.map((fact) => {
          const isBold = isHighlightedFactRow(fact.label);
          return (
            <tr
              key={`${fact.label}-${fact.value}`}
              className={isBold ? "bg-brand-weak/45" : "bg-card"}
            >
              <th
                scope="row"
                className={`w-[46%] px-3 py-2 text-left align-top ${
                  isBold ? "font-extrabold text-ink" : "font-medium text-muted"
                }`}
              >
                {fact.label}
              </th>
              <td
                className={`px-3 py-2 text-right align-top ${
                  isBold
                    ? "font-extrabold text-brand-ink"
                    : "font-semibold text-ink"
                }`}
              >
                {fact.value}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ProductDetailsSection({ product }: { product: Product }) {
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/details/${encodeURIComponent(product.slug)}.json`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((raw: unknown) => {
        if (raw === null) return;
        const parsed = productDetailSchema.safeParse(raw);
        if (parsed.success) {
          setDetail(parsed.data);
        }
      })
      .catch(() => {
        // Fallback to inline catalog summary & facts when offline.
      });
    return () => controller.abort();
  }, [product.slug]);

  const infographics = (detail?.infographics ?? []).filter((img) =>
    isSafeImageUrl(img.src),
  );
  const blocks = detail?.blocks ?? [];
  const facts =
    detail !== null && detail.facts.length > 0
      ? detail.facts
      : product.labelFacts;
  const specs = detail?.specs ?? [];
  const labTests = (detail?.labTests ?? []).filter((img) =>
    isSafeImageUrl(img.src),
  );
  const services = detail?.services ?? [];
  const faqs = detail?.faqs ?? [];
  const reviewList = detail?.reviews.items ?? [];
  const visibleReviews = showAllReviews
    ? reviewList
    : reviewList.slice(0, INITIAL_REVIEWS_LIMIT);
  const relatedProducts = productsByIds(detail?.relatedSlugs ?? []).slice(0, 6);

  // Place the single nutrition table directly under the article's "Thành phần"
  // heading when present; otherwise render it once right after the description.
  const nutritionHeadingIdx =
    facts.length > 0
      ? blocks.findIndex(
          (b) => b.type === "heading" && isNutritionHeading(b.text),
        )
      : -1;

  const collapseLimit =
    nutritionHeadingIdx >= 0
      ? Math.max(COLLAPSED_BLOCK_LIMIT, nutritionHeadingIdx + 1)
      : COLLAPSED_BLOCK_LIMIT;
  const visibleBlocks = isContentExpanded
    ? blocks
    : blocks.slice(0, collapseLimit);
  const renderedFactsInline = nutritionHeadingIdx >= 0;

  return (
    <>
      {infographics.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.infoImagesHeading}
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {infographics.map((img) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt || product.name}
                loading="lazy"
                className="w-full rounded-xl border border-line object-contain"
              />
            ))}
          </div>
        </section>
      )}

      <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs leading-relaxed">
        <h2 className="text-sm font-extrabold text-ink">
          {shopMessages.product.descriptionHeading}
        </h2>

        {blocks.length === 0 ? (
          <>
            <p className="mt-1.5 text-ink">{product.summary}</p>
            {facts.length > 0 && (
              <div className="mt-3">
                <h3 className="text-[13px] font-extrabold text-ink">
                  {shopMessages.product.labelFactsHeading}
                </h3>
                <NutritionFactsTable facts={facts} />
              </div>
            )}
          </>
        ) : (
          <div className="mt-2 space-y-2.5">
            {visibleBlocks.map((block, index) => (
              <Fragment key={`blk-${index}`}>
                {block.type === "heading" && (
                  <h3 className="pt-1 text-[13.5px] font-extrabold text-ink">
                    {block.text}
                  </h3>
                )}
                {block.type === "paragraph" && (
                  <p className="text-ink">
                    <RichSegments segments={block.segments} />
                  </p>
                )}
                {block.type === "list" && (
                  <ul className="list-disc space-y-1 pl-4 text-ink">
                    {block.items.map((segs, itemIdx) => (
                      <li key={`li-${index}-${itemIdx}`}>
                        <RichSegments segments={segs} />
                      </li>
                    ))}
                  </ul>
                )}
                {block.type === "image" && isSafeImageUrl(block.src) && (
                  <img
                    src={block.src}
                    alt={block.alt || product.name}
                    loading="lazy"
                    className="w-full rounded-xl border border-line object-contain"
                  />
                )}
                {index === nutritionHeadingIdx && (
                  <NutritionFactsTable facts={facts} />
                )}
              </Fragment>
            ))}

            {!renderedFactsInline && facts.length > 0 && (
              <div className="pt-1">
                <h3 className="text-[13px] font-extrabold text-ink">
                  {shopMessages.product.labelFactsHeading}
                </h3>
                <NutritionFactsTable facts={facts} />
              </div>
            )}

            {blocks.length > collapseLimit && (
              <button
                type="button"
                onClick={() => setIsContentExpanded((prev) => !prev)}
                className="mt-1 w-full rounded-xl border border-line bg-paper py-2 text-xs font-bold text-brand-ink"
              >
                {isContentExpanded
                  ? shopMessages.product.collapseDetails
                  : shopMessages.product.expandDetails}
              </button>
            )}
          </div>
        )}
      </section>

      {specs.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.specsHeading}
          </h2>
          <dl className="mt-2 divide-y divide-line text-xs">
            {specs.map((spec) => (
              <div
                key={`${spec.label}-${spec.value}`}
                className="grid grid-cols-[9rem_1fr] gap-2 py-2"
              >
                <dt className="text-muted">{spec.label}</dt>
                <dd className="font-medium text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {labTests.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
            <FileCheck2 className="h-4 w-4 text-good" />
            {shopMessages.product.labTestsHeading}
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {labTests.map((img) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt || product.name}
                loading="lazy"
                className="w-full rounded-xl border border-line object-contain"
              />
            ))}
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.servicesHeading}
          </h2>
          <ul className="mt-2 space-y-1.5">
            {services.map((service) => (
              <li key={service} className="flex items-start gap-2 text-ink">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" />
                <span>{service}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.faqHeading}
          </h2>
          <div className="mt-2 divide-y divide-line">
            {faqs.map((item) => (
              <details key={item.q} className="group py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold text-ink">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-1.5 leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {reviewList.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">
              {shopMessages.product.reviewsHeading(
                detail?.reviews.count ?? reviewList.length,
              )}
            </h2>
            {detail !== null && detail.reviews.avg > 0 && (
              <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {detail.reviews.avg.toFixed(1)}
              </span>
            )}
          </div>

          <div className="mt-2.5 divide-y divide-line">
            {visibleReviews.map((review, idx) => (
              <article
                key={`${review.author}-${review.date}-${idx}`}
                className="py-2.5 first:pt-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[13px] text-ink">
                    {review.author}
                  </strong>
                  <span className="text-[11px] text-muted">{review.date}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex text-amber-500"
                    aria-label={`${review.stars}/5`}
                  >
                    {Array.from({ length: review.stars }).map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        className="h-3 w-3 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </span>
                  {review.badge !== "" && (
                    <span className="rounded-full bg-good-weak px-2 py-0.5 text-[10.5px] font-semibold text-good">
                      {review.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed text-ink">{review.text}</p>
                {review.images.length > 0 && (
                  <div className="mt-2 flex gap-2 overflow-x-auto">
                    {review.images.filter(isSafeImageUrl).map((imgSrc) => (
                      <img
                        key={imgSrc}
                        src={imgSrc}
                        alt=""
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-lg border border-line object-cover"
                      />
                    ))}
                  </div>
                )}
                {review.reply !== "" && (
                  <div className="mt-2 rounded-xl bg-paper px-3 py-2 text-[11.5px]">
                    <strong className="block text-brand-ink">
                      {shopMessages.product.shopReplyLabel}
                    </strong>
                    <p className="mt-0.5 text-muted">{review.reply}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          {reviewList.length > INITIAL_REVIEWS_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="mt-2 w-full rounded-xl border border-line bg-paper py-2 text-xs font-bold text-brand-ink"
            >
              {showAllReviews
                ? shopMessages.product.collapseReviews
                : shopMessages.product.showAllReviews(reviewList.length)}
            </button>
          )}
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-2.5 px-3.5 text-sm font-extrabold text-ink">
            {shopMessages.product.relatedHeading}
          </h2>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pb-2">
            {relatedProducts.map((item) => (
              <ProductCard key={item.slug} product={item} compact />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
