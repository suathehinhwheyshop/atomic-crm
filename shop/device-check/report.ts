import { checkStatuses } from "./checkStatus";
import type { Diagnostics } from "./diagnostics";
import type { Outcome, Results } from "./results";
import type { PageTimings } from "./timings";
import type { VisitRecord } from "./visits";

export interface ReportInput {
  diagnostics: Diagnostics;
  /** Figures of the first open on this device: the speed verdict uses them. */
  firstOpenTimings: PageTimings;
  /** Figures of the current load. */
  timings: PageTimings;
  results: Results;
  oaId: string | null;
}

const milliseconds = (value: number | null): string =>
  value === null ? "?" : `${value} ms`;

const figures = (timings: PageTimings): string =>
  [
    `firstByte ${milliseconds(timings.firstByte)}`,
    `rendered ${milliseconds(timings.rendered)}`,
    `firstPaint ${milliseconds(timings.firstPaint)}`,
    `largestPaint ${milliseconds(timings.largestPaint)}`,
  ].join(", ");

const visits = (record: VisitRecord | null): string => {
  if (record === null) return "blocked";
  return record.previousAt === null
    ? `${record.count}`
    : `${record.count} (previous ${record.previousAt})`;
};

const outcome = (value: Outcome | undefined): string => value ?? "not-tried";

/**
 * Plain-text summary the tester copies back to the team. Kept in a fixed
 * `key: value` layout so results from several phones compare line by line.
 */
export const buildReport = ({
  diagnostics,
  firstOpenTimings,
  timings,
  results,
  oaId,
}: ReportInput): string => {
  const statuses = checkStatuses(diagnostics, firstOpenTimings, results);
  const share = diagnostics.canShareFiles
    ? outcome(results.qrShare)
    : "unsupported";
  const afterReopen =
    results.memory === "fail" ? "still-first" : "not-reported";

  return [
    "WheyShop device check",
    `opened: ${diagnostics.openedAt.toISOString()} (${diagnostics.navigationType ?? "unknown"})`,
    `1 zalo: ${statuses.zalo} (platform ${diagnostics.environment.platform})`,
    `2 speed: ${statuses.speed} (first open: ${figures(firstOpenTimings)})`,
    `this load: ${figures(timings)}`,
    `3 memory: ${statuses.memory} (localStorage ${visits(diagnostics.localVisits)}, cookie ${visits(diagnostics.cookieVisits)}, afterReopen ${afterReopen})`,
    `4 qr: ${statuses.qr} (longPress ${outcome(results.qrLongPress)}, download ${outcome(results.qrDownload)}, share ${share})`,
    `5 copy: ${statuses.copy}`,
    `6 oaChat: ${oaId === null ? "no-oa-id" : `${statuses.oaChat} (oa ${oaId})`}`,
    `7 preview: ${statuses.preview}`,
    `source: ${diagnostics.source ?? "none"}`,
    `screen: ${diagnostics.screen}`,
    `url: ${diagnostics.url}`,
    `ua: ${diagnostics.userAgent}`,
  ].join("\n");
};
