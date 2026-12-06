import { describe, expect, it } from "vitest";

import type { Diagnostics } from "./diagnostics";
import { buildReport } from "./report";
import type { PageTimings } from "./timings";

const FIRST_OPEN_ON_IPHONE: Diagnostics = {
  openedAt: new Date("2026-12-06T07:02:00.000Z"),
  navigationType: "navigate",
  userAgent: "Mozilla/5.0 (iPhone) Zalo iOS/999",
  environment: { isZalo: true, platform: "ios" },
  localVisits: { count: 1, previousAt: null },
  cookieVisits: { count: 1, previousAt: null },
  source: "oa_menu",
  url: "https://shop.example/?src=oa_menu&utm_source=zalo",
  screen: "390 × 844 @3x",
  canShareFiles: false,
};

const SLOW: PageTimings = {
  firstByte: 900,
  rendered: 3900,
  firstPaint: 4000,
  largestPaint: 4100,
};

const NO_PAINT_REPORTED: PageTimings = {
  firstByte: 120,
  rendered: 410,
  firstPaint: null,
  largestPaint: null,
};

// The report is compared line by line across phones, so its exact layout is
// the contract: these tests pin every line.
describe("buildReport", () => {
  it("lists every check as open on a first load where nothing was tried", () => {
    // Act
    const report = buildReport({
      diagnostics: FIRST_OPEN_ON_IPHONE,
      firstOpenTimings: NO_PAINT_REPORTED,
      timings: NO_PAINT_REPORTED,
      results: {},
      oaId: null,
    });

    // Assert
    expect(report).toBe(
      [
        "WheyShop device check",
        "opened: 2026-12-06T07:02:00.000Z (navigate)",
        "1 zalo: pass (platform ios)",
        "2 speed: pass (first open: firstByte 120 ms, rendered 410 ms, firstPaint ?, largestPaint ?)",
        "this load: firstByte 120 ms, rendered 410 ms, firstPaint ?, largestPaint ?",
        "3 memory: todo (localStorage 1, cookie 1, afterReopen not-reported)",
        "4 qr: todo (longPress not-tried, download not-tried, share unsupported)",
        "5 copy: todo",
        "6 oaChat: no-oa-id",
        "7 preview: todo",
        "source: oa_menu",
        "screen: 390 × 844 @3x",
        "url: https://shop.example/?src=oa_menu&utm_source=zalo",
        "ua: Mozilla/5.0 (iPhone) Zalo iOS/999",
      ].join("\n"),
    );
  });

  it("carries every answer of a finished run, with the first open's speed", () => {
    // Act
    const report = buildReport({
      diagnostics: {
        ...FIRST_OPEN_ON_IPHONE,
        navigationType: "back_forward",
        environment: { isZalo: false, platform: "android" },
        cookieVisits: { count: 3, previousAt: "2026-12-06T02:00:00.000Z" },
        source: null,
        url: "https://shop.example/",
        canShareFiles: true,
      },
      firstOpenTimings: SLOW,
      timings: { ...NO_PAINT_REPORTED, firstPaint: 600, largestPaint: 640 },
      results: {
        memory: "fail",
        qrLongPress: "fail",
        qrDownload: "fail",
        qrShare: "pass",
        copy: "fail",
        oaChat: "pass",
        preview: "fail",
      },
      oaId: "1234567890",
    });

    // Assert
    expect(report).toBe(
      [
        "WheyShop device check",
        "opened: 2026-12-06T07:02:00.000Z (back_forward)",
        "1 zalo: todo (platform android)",
        "2 speed: fail (first open: firstByte 900 ms, rendered 3900 ms, firstPaint 4000 ms, largestPaint 4100 ms)",
        "this load: firstByte 120 ms, rendered 410 ms, firstPaint 600 ms, largestPaint 640 ms",
        "3 memory: fail (localStorage 1, cookie 3 (previous 2026-12-06T02:00:00.000Z), afterReopen still-first)",
        "4 qr: pass (longPress fail, download fail, share pass)",
        "5 copy: fail",
        "6 oaChat: pass (oa 1234567890)",
        "7 preview: fail",
        "source: none",
        "screen: 390 × 844 @3x",
        "url: https://shop.example/",
        "ua: Mozilla/5.0 (iPhone) Zalo iOS/999",
      ].join("\n"),
    );
  });

  it("says so when the browser tells neither how the load started nor whether it keeps data", () => {
    // Act
    const report = buildReport({
      diagnostics: {
        ...FIRST_OPEN_ON_IPHONE,
        navigationType: null,
        localVisits: null,
        cookieVisits: null,
      },
      firstOpenTimings: NO_PAINT_REPORTED,
      timings: NO_PAINT_REPORTED,
      results: {},
      oaId: null,
    });

    // Assert
    expect(report).toContain("opened: 2026-12-06T07:02:00.000Z (unknown)");
    expect(report).toContain(
      "3 memory: fail (localStorage blocked, cookie blocked, afterReopen not-reported)",
    );
  });
});
