import { describe, expect, it } from "vitest";

import { detectEnvironment } from "./environment";

// The two Zalo user agents below follow the format we expect ("Zalo iOS/…",
// "Zalo android/…"). Replace them with the strings reported by real phones
// once the device check has been run.
const ZALO_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/999 ZaloTheme/light ZaloLanguage/vn";
const ZALO_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36 Zalo android/999 ZaloTheme/light ZaloLanguage/vi";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const CHROME_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const CHROME_DESKTOP =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

describe("detectEnvironment", () => {
  it.each([
    ["Zalo on an iPhone", ZALO_IPHONE, { isZalo: true, platform: "ios" }],
    ["Zalo on Android", ZALO_ANDROID, { isZalo: true, platform: "android" }],
    ["Safari on an iPhone", SAFARI_IPHONE, { isZalo: false, platform: "ios" }],
    [
      "Chrome on Android",
      CHROME_ANDROID,
      { isZalo: false, platform: "android" },
    ],
    ["a desktop browser", CHROME_DESKTOP, { isZalo: false, platform: "other" }],
  ])("recognises %s", (_name, userAgent, expected) => {
    // Act
    const environment = detectEnvironment(userAgent);

    // Assert
    expect(environment).toEqual(expected);
  });
});
