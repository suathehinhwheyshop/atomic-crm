// Fast, deterministic VND formatting without constructing Intl formatters on
// initial page load (building the first Intl instance can take tens of ms on
// budget phones inside an in-app WebView).

export const formatVnd = (amount: number): string => {
  const rounded = Math.round(Math.abs(amount));
  const digits = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return amount < 0 ? `-${digits}đ` : `${digits}đ`;
};

export const discountPercent = (
  price: number,
  compareAtPrice?: number,
): number | null => {
  if (compareAtPrice === undefined || compareAtPrice <= price) return null;
  const pct = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  return pct > 0 ? pct : null;
};

export const pricePerServing = (
  price: number,
  servings?: number,
): number | null => {
  if (servings === undefined || servings <= 0) return null;
  return Math.round(price / servings / 100) * 100;
};

export const servingSavingsPercent = (
  referencePrice: number,
  referenceServings: number | undefined,
  candidatePrice: number,
  candidateServings: number | undefined,
): number | null => {
  if (
    referenceServings === undefined ||
    referenceServings <= 0 ||
    candidateServings === undefined ||
    candidateServings <= 0
  ) {
    return null;
  }
  const refPerServing = referencePrice / referenceServings;
  const candPerServing = candidatePrice / candidateServings;
  if (candPerServing >= refPerServing) return null;
  const pct = Math.round(
    ((refPerServing - candPerServing) / refPerServing) * 100,
  );
  return pct > 0 ? pct : null;
};
