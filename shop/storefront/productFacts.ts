import type { LabelFact } from "./catalog";

export interface HighlightMetric {
  label: string;
  value: string;
  accent?: "brand" | "good" | "default";
}

const PRIORITY_MATCHERS: readonly {
  match: RegExp;
  shortLabel: string;
  accent: "brand" | "good" | "default";
}[] = [
  { match: /^protein$/i, shortLabel: "Protein", accent: "brand" },
  { match: /^calo/i, shortLabel: "Calo", accent: "default" },
  { match: /^đường/i, shortLabel: "Đường", accent: "good" },
  { match: /số lần dùng/i, shortLabel: "Lần dùng", accent: "default" },
  { match: /^bcaa/i, shortLabel: "BCAA", accent: "brand" },
  { match: /^creatine/i, shortLabel: "Creatine", accent: "brand" },
];

const compactValue = (raw: string): string => {
  const firstPart = raw.split("(")[0].trim();
  return firstPart.length <= 12 ? firstPart : `${firstPart.slice(0, 11)}…`;
};

export const splitProductFacts = (
  facts: readonly LabelFact[],
  servings?: number,
): {
  servingTitle: string | null;
  highlights: HighlightMetric[];
  remainingFacts: LabelFact[];
} => {
  const servingFact = facts.find((f) => /khẩu phần/i.test(f.label));
  const usedLabels = new Set<string>();
  const highlights: HighlightMetric[] = [];

  for (const matcher of PRIORITY_MATCHERS) {
    if (highlights.length >= 4) break;
    const found = facts.find(
      (f) => !usedLabels.has(f.label) && matcher.match.test(f.label),
    );
    if (found !== undefined) {
      usedLabels.add(found.label);
      highlights.push({
        label: matcher.shortLabel,
        value: compactValue(found.value),
        accent: matcher.accent,
      });
    }
  }

  if (
    highlights.length > 0 &&
    highlights.length < 4 &&
    servings !== undefined &&
    !highlights.some((h) => h.label === "Lần dùng")
  ) {
    highlights.push({
      label: "Lần dùng",
      value: String(servings),
      accent: "default",
    });
  }

  const remainingFacts = facts.filter(
    (f) => !usedLabels.has(f.label) && f !== servingFact,
  );

  return {
    servingTitle: servingFact?.value ?? null,
    highlights,
    remainingFacts,
  };
};
