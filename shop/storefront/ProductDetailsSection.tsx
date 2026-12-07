import { Check, ChevronDown, FileCheck2 } from "lucide-react";
import { useEffect, useState } from "react";
import * as z from "zod/mini";

import type { Product } from "./catalog";
import { shopMessages } from "./messages";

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

const contentBlockSchema = z.union([
  z.object({ type: z.literal("heading"), text: z.string() }),
  z.object({ type: z.literal("paragraph"), text: z.string() }),
  z.object({ type: z.literal("list"), items: z.array(z.string()) }),
  z.object({ type: z.literal("image"), src: z.string(), alt: z.string() }),
]);

const productDetailSchema = z.object({
  slug: z.string(),
  services: z.array(z.string()),
  infographics: z.array(imageItemSchema),
  labTests: z.array(imageItemSchema),
  facts: z.array(factItemSchema),
  specs: z.array(factItemSchema),
  blocks: z.array(contentBlockSchema),
  faqs: z.array(faqItemSchema),
});

type ProductDetail = z.infer<typeof productDetailSchema>;

const isSafeImageUrl = (src: string): boolean =>
  src.startsWith(ALLOWED_IMAGE_PREFIX);

const COLLAPSED_BLOCK_LIMIT = 4;

export function ProductDetailsSection({ product }: { product: Product }) {
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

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
        // Fallback to inline catalog summary & facts if offline or aborted.
      });
    return () => controller.abort();
  }, [product.slug]);

  const facts =
    detail !== null && detail.facts.length > 0
      ? detail.facts
      : product.labelFacts;
  const specs = detail?.specs ?? [];
  const services = detail?.services ?? [];
  const labTests = (detail?.labTests ?? []).filter((img) =>
    isSafeImageUrl(img.src),
  );
  const blocks = detail?.blocks ?? [];
  const visibleBlocks = isExpanded
    ? blocks
    : blocks.slice(0, COLLAPSED_BLOCK_LIMIT);
  const faqs = detail?.faqs ?? [];

  return (
    <>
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

      {facts.length > 0 && (
        <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.product.labelFactsHeading}
          </h2>
          <dl className="mt-2 divide-y divide-line text-xs">
            {facts.map((fact) => (
              <div
                key={`${fact.label}-${fact.value}`}
                className="grid grid-cols-[9rem_1fr] gap-2 py-2"
              >
                <dt className="text-muted">{fact.label}</dt>
                <dd className="font-medium text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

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

      <section className="mx-3.5 mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs leading-relaxed">
        <h2 className="text-sm font-extrabold text-ink">
          {shopMessages.product.descriptionHeading}
        </h2>

        {blocks.length === 0 ? (
          <p className="mt-1.5 text-ink">{product.summary}</p>
        ) : (
          <div className="mt-2 space-y-2.5">
            {visibleBlocks.map((block, index) => {
              if (block.type === "heading") {
                return (
                  <h3
                    key={`h-${index}`}
                    className="pt-1 text-[13.5px] font-extrabold text-ink"
                  >
                    {block.text}
                  </h3>
                );
              }
              if (block.type === "paragraph") {
                return (
                  <p key={`p-${index}`} className="text-ink">
                    {block.text}
                  </p>
                );
              }
              if (block.type === "list") {
                return (
                  <ul
                    key={`l-${index}`}
                    className="list-disc space-y-1 pl-4 text-ink"
                  >
                    {block.items.map((item, itemIdx) => (
                      <li key={`li-${index}-${itemIdx}`}>{item}</li>
                    ))}
                  </ul>
                );
              }
              if (!isSafeImageUrl(block.src)) return null;
              return (
                <img
                  key={`img-${index}`}
                  src={block.src}
                  alt={block.alt || product.name}
                  loading="lazy"
                  className="w-full rounded-xl border border-line object-contain"
                />
              );
            })}

            {blocks.length > COLLAPSED_BLOCK_LIMIT && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="mt-1 w-full rounded-xl border border-line bg-paper py-2 text-xs font-bold text-brand-ink"
              >
                {isExpanded
                  ? shopMessages.product.collapseDetails
                  : shopMessages.product.expandDetails}
              </button>
            )}
          </div>
        )}
      </section>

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
    </>
  );
}
