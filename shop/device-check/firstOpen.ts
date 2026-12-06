import { useEffect, useState } from "react";

import type { KeyValueStore } from "./stores";
import { pageTimingsSchema, type PageTimings } from "./timings";

const readSaved = (store: KeyValueStore): PageTimings | null => {
  try {
    const raw = store.read();
    if (raw === null) return null;
    const parsed = pageTimingsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    // Unreadable storage or malformed content: nothing is saved.
    return null;
  }
};

export interface FirstOpenTimings {
  timings: PageTimings;
  /** True while the current load is itself the first open. */
  isThisLoad: boolean;
}

/**
 * Load figures of the first open on this device. Later opens are faster,
 * because the browser already holds the files, and the check list makes the
 * tester reopen the page before the result is sent. The first figures are
 * therefore kept in the store: while nothing is saved, the current load is
 * the first open and gets saved.
 */
export const useFirstOpenTimings = (
  store: KeyValueStore,
  current: PageTimings,
): FirstOpenTimings => {
  const [saved] = useState(() => readSaved(store));

  useEffect(() => {
    if (saved !== null || current.rendered === null) return;
    try {
      store.write(JSON.stringify(current));
    } catch {
      // Storage refused the write: every open then counts as a first open, and
      // the "remembers between opens" check reports the cause.
    }
  }, [store, saved, current]);

  return saved === null
    ? { timings: current, isThisLoad: true }
    : { timings: saved, isThisLoad: false };
};
