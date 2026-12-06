import { useEffect, useState } from "react";
import * as z from "zod/mini";

const milliseconds = z.nullable(z.int().check(z.minimum(0)));

/**
 * Figures of one page load, in milliseconds since the navigation started.
 * A figure is null until the browser reports it, and stays null in browsers
 * that never do.
 */
export const pageTimingsSchema = z.object({
  /** The first byte of the page arrived. */
  firstByte: milliseconds,
  /** The app had put its content into the page. Measured in every browser. */
  rendered: milliseconds,
  /** First Contentful Paint. */
  firstPaint: milliseconds,
  /** Largest Contentful Paint. Many iPhones do not report it. */
  largestPaint: milliseconds,
});

export type PageTimings = z.infer<typeof pageTimingsSchema>;

export type SpeedMetric = "largestPaint" | "firstPaint" | "rendered";

// Most telling figure first: the verdict uses the best one a browser reports.
const SPEED_METRICS: readonly SpeedMetric[] = [
  "largestPaint",
  "firstPaint",
  "rendered",
];

// "Good" limits of Google's Core Web Vitals for the two paints. The app's own
// mark stands in for the first paint where the browser reports no paint.
const FAST_LIMIT_MS: Record<SpeedMetric, number> = {
  largestPaint: 2500,
  firstPaint: 1800,
  rendered: 1800,
};

export interface SpeedVerdict {
  metric: SpeedMetric;
  value: number;
  limit: number;
  isFast: boolean;
}

/** Judges a load on its most telling figure; null while nothing is measured. */
export const judgeSpeed = (timings: PageTimings): SpeedVerdict | null => {
  for (const metric of SPEED_METRICS) {
    const value = timings[metric];
    if (value !== null) {
      const limit = FAST_LIMIT_MS[metric];
      return { metric, value, limit, isFast: value <= limit };
    }
  }
  return null;
};

const NOT_MEASURED: PageTimings = {
  firstByte: null,
  rendered: null,
  firstPaint: null,
  largestPaint: null,
};

/**
 * The navigation entry of this page load, null in browsers without one.
 * Read without `instanceof PerformanceNavigationTiming`: older WebKit does not
 * define that class, and naming it there throws.
 */
export const readNavigationEntry = (): PerformanceNavigationTiming | null => {
  const entries = performance.getEntriesByType("navigation");
  return entries.length > 0
    ? (entries[0] as PerformanceNavigationTiming)
    : null;
};

const observeEntries = (
  type: "paint" | "largest-contentful-paint",
  onEntry: (entry: PerformanceEntry) => void,
): (() => void) => {
  if (
    typeof PerformanceObserver === "undefined" ||
    !PerformanceObserver.supportedEntryTypes?.includes(type)
  ) {
    return () => {};
  }
  const observer = new PerformanceObserver((list) =>
    list.getEntries().forEach(onEntry),
  );
  observer.observe({ type, buffered: true });
  return () => observer.disconnect();
};

/** Measures how fast the current page loaded, updating as figures arrive. */
export const usePageTimings = (): PageTimings => {
  const [timings, setTimings] = useState<PageTimings>(NOT_MEASURED);

  useEffect(() => {
    const add = (figures: Partial<PageTimings>): void =>
      setTimings((current) => ({ ...current, ...figures }));

    // The frame after the first commit: the content is in the page.
    const frame = requestAnimationFrame(() => {
      const navigation = readNavigationEntry();
      add({
        firstByte:
          navigation === null ? null : Math.round(navigation.responseStart),
        rendered: Math.round(performance.now()),
      });
    });
    const stopFirstPaint = observeEntries("paint", (entry) => {
      if (entry.name === "first-contentful-paint") {
        add({ firstPaint: Math.round(entry.startTime) });
      }
    });
    // Reported again each time a larger element is painted: the last one wins.
    const stopLargestPaint = observeEntries(
      "largest-contentful-paint",
      (entry) => add({ largestPaint: Math.round(entry.startTime) }),
    );

    return () => {
      cancelAnimationFrame(frame);
      stopFirstPaint();
      stopLargestPaint();
    };
  }, []);

  return timings;
};
