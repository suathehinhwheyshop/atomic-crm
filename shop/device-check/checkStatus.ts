import type { Diagnostics } from "./diagnostics";
import type { Outcome, Results } from "./results";
import { judgeSpeed, type PageTimings } from "./timings";
import { hasForgottenVisits, type VisitRecord } from "./visits";

export type CheckStatus = "pass" | "fail" | "todo" | "measuring";

export type CheckId =
  "zalo" | "speed" | "memory" | "qr" | "copy" | "oaChat" | "preview";

const fromOutcome = (outcome: Outcome | undefined): CheckStatus =>
  outcome ?? "todo";

const speedStatus = (timings: PageTimings): CheckStatus => {
  const verdict = judgeSpeed(timings);
  if (verdict === null) return "measuring";
  return verdict.isFast ? "pass" : "fail";
};

const memoryStatus = (
  local: VisitRecord | null,
  cookie: VisitRecord | null,
  testerVerdict: Outcome | undefined,
): CheckStatus => {
  if (local === null) return "fail";
  if (local.count >= 2) return "pass";
  // A first open proves nothing yet. It is a failure once the cookie or the
  // tester says the page had been opened before.
  const wasForgotten =
    hasForgottenVisits(local, cookie) || testerVerdict === "fail";
  return wasForgotten ? "fail" : "todo";
};

// One working way to save the image is enough; it only fails once every way
// the device offers has been tried without success.
const qrStatus = (results: Results, canShareFiles: boolean): CheckStatus => {
  const tried = [
    results.qrLongPress,
    results.qrDownload,
    ...(canShareFiles ? [results.qrShare] : []),
  ];
  if (tried.includes("pass")) return "pass";
  return tried.every((outcome) => outcome === "fail") ? "fail" : "todo";
};

/**
 * Status of every check. `firstOpenTimings` are the figures of the first open
 * on the device: the speed verdict is about a customer's first visit.
 */
export const checkStatuses = (
  diagnostics: Diagnostics,
  firstOpenTimings: PageTimings,
  results: Results,
): Record<CheckId, CheckStatus> => ({
  zalo: diagnostics.environment.isZalo ? "pass" : "todo",
  speed: speedStatus(firstOpenTimings),
  memory: memoryStatus(
    diagnostics.localVisits,
    diagnostics.cookieVisits,
    results.memory,
  ),
  qr: qrStatus(results, diagnostics.canShareFiles),
  copy: fromOutcome(results.copy),
  oaChat: fromOutcome(results.oaChat),
  preview: fromOutcome(results.preview),
});
