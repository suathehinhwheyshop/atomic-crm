import * as z from "zod/mini";

import type { KeyValueStore } from "./stores";

export interface VisitRecord {
  /** How many times the page has been opened, this time included. */
  count: number;
  /** ISO time of the previous open, null on the first one. */
  previousAt: string | null;
}

const savedVisitsSchema = z.object({
  count: z.int().check(z.minimum(0)),
  lastAt: z.nullable(z.iso.datetime()),
  previousAt: z.nullable(z.iso.datetime()),
});

type SavedVisits = z.infer<typeof savedVisitsSchema>;

const NO_VISITS: SavedVisits = { count: 0, lastAt: null, previousAt: null };

const parseSaved = (raw: string | null): SavedVisits => {
  if (raw === null) return NO_VISITS;
  try {
    const parsed = savedVisitsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : NO_VISITS;
  } catch {
    // Not JSON: someone else wrote this key, start counting again.
    return NO_VISITS;
  }
};

/**
 * Counts one more open of the page in the given store. A load that only
 * continues an open already counted (`isNewOpen` false: a reload, a step back
 * in history) returns that open again instead of adding one.
 * Returns null when the store cannot keep data: the storage API throws, or
 * the browser accepts the write and silently drops it.
 */
export const recordVisit = (
  store: KeyValueStore,
  now: Date,
  isNewOpen: boolean,
): VisitRecord | null => {
  try {
    const saved = parseSaved(store.read());
    if (!isNewOpen && saved.count > 0) {
      return { count: saved.count, previousAt: saved.previousAt };
    }
    const next: SavedVisits = {
      count: saved.count + 1,
      lastAt: now.toISOString(),
      previousAt: saved.lastAt,
    };
    store.write(JSON.stringify(next));
    const wasKept = parseSaved(store.read()).count === next.count;
    return wasKept ? { count: next.count, previousAt: next.previousAt } : null;
  } catch {
    return null;
  }
};

/**
 * True when local storage says "first open" while the cookie has counted
 * more: the browser wiped local storage between two opens.
 */
export const hasForgottenVisits = (
  local: VisitRecord,
  cookie: VisitRecord | null,
): boolean => local.count === 1 && cookie !== null && cookie.count > 1;

// Vietnam is UTC+7 all year. Plain arithmetic, because building an Intl
// formatter costs tens of milliseconds on a slow phone.
const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Shows a visit time the way customers read it: `14:02 06/12`, Vietnam time. */
export const formatVisitTime = (isoTime: string): string => {
  const local = new Date(
    Date.parse(isoTime) + VIETNAM_UTC_OFFSET_MS,
  ).toISOString();
  const [date, clock] = local.split("T");
  const [, month, day] = date.split("-");
  return `${clock.slice(0, 5)} ${day}/${month}`;
};
