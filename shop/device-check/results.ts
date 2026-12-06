import { useEffect, useState } from "react";
import * as z from "zod/mini";

import type { KeyValueStore } from "./stores";

// "memory" is only ever recorded as a failure: the tester reopened the page
// and it still claimed to be the first open.
const RESULT_IDS = [
  "memory",
  "qrLongPress",
  "qrDownload",
  "qrShare",
  "copy",
  "oaChat",
  "preview",
] as const;

export type ResultId = (typeof RESULT_IDS)[number];
export type Outcome = "pass" | "fail";

const resultsSchema = z.partialRecord(
  z.enum(RESULT_IDS),
  z.enum(["pass", "fail"]),
);

/** Outcomes recorded on the device; a missing id means "not tried yet". */
export type Results = z.infer<typeof resultsSchema>;

const readResults = (store: KeyValueStore): Results => {
  try {
    const parsed = resultsSchema.safeParse(JSON.parse(store.read() ?? "{}"));
    return parsed.success ? parsed.data : {};
  } catch {
    // Unreadable storage or malformed content: start with nothing recorded.
    return {};
  }
};

/**
 * Recorded outcomes, kept in the store so they survive the reloads that some
 * checks cause (jumping to the OA chat and coming back).
 */
export const useStoredResults = (
  store: KeyValueStore,
): [Results, (id: ResultId, outcome: Outcome) => void] => {
  const [results, setResults] = useState<Results>(() => readResults(store));

  useEffect(() => {
    try {
      store.write(JSON.stringify(results));
    } catch {
      // Storage refused the write: outcomes stay on screen for this visit, and
      // the "remembers between opens" check already reports the cause.
    }
  }, [store, results]);

  const setResult = (id: ResultId, outcome: Outcome): void =>
    setResults((current) => ({ ...current, [id]: outcome }));

  return [results, setResult];
};
