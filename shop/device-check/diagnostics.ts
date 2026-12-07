import { detectEnvironment, type Environment } from "./environment";
import { cookieStore, localStorageStore } from "./stores";
import { readNavigationEntry } from "./timings";
import { readSource } from "./urlParams";
import { recordVisit, type VisitRecord } from "./visits";

const VISITS_STORAGE_KEY = "ws.check.visits";
const VISITS_COOKIE_NAME = "ws_check_visits";

/** What the page learns about the device by itself, once per page load. */
export interface Diagnostics {
  openedAt: Date;
  /** How this load started; null when the browser does not say. */
  navigationType: NavigationTimingType | null;
  userAgent: string;
  environment: Environment;
  /** null when the browser cannot keep data in that store. */
  localVisits: VisitRecord | null;
  cookieVisits: VisitRecord | null;
  source: string | null;
  /** Full address of this load, with whatever the opening app added to it. */
  url: string;
  screen: string;
  canShareFiles: boolean;
}

const detectFileSharing = (): boolean => {
  if (typeof navigator.canShare !== "function") return false;
  try {
    const probe = new File([""], "probe.png", { type: "image/png" });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
};

/**
 * Reads the device facts and counts this open. Call it once per page load,
 * outside React: every call for a new open adds one to the visit counters.
 */
export const collectDiagnostics = (): Diagnostics => {
  const openedAt = new Date();
  const userAgent = navigator.userAgent;
  const navigationType = readNavigationEntry()?.type ?? null;
  // A reload or a step back in history continues the same open. Counting it
  // would make storage that only lasts one session look like it remembers.
  const isNewOpen =
    navigationType !== "reload" && navigationType !== "back_forward";

  return {
    openedAt,
    navigationType,
    userAgent,
    environment: detectEnvironment(userAgent, window.location.search),
    localVisits: recordVisit(
      localStorageStore(VISITS_STORAGE_KEY),
      openedAt,
      isNewOpen,
    ),
    cookieVisits: recordVisit(
      cookieStore(VISITS_COOKIE_NAME),
      openedAt,
      isNewOpen,
    ),
    source: readSource(window.location.search),
    url: window.location.href,
    screen: `${window.innerWidth} × ${window.innerHeight} @${window.devicePixelRatio}x`,
    canShareFiles: detectFileSharing(),
  };
};
