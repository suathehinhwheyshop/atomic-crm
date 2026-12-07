import { describe, expect, it } from "vitest";

import { detectEnvironment } from "./environment";

// Real strings captured on 2026-12-07 from the owner's iPhone and Android test.
const ZALO_IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/261102804 ZaloTheme/light ZaloLanguage/vn";
const ZALO_ANDROID_TAB_UA =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
const ZALO_ANDROID_SEARCH =
  "?zarsrc=30&utm_source=zalo&utm_medium=zalo&utm_campaign=zalo&gidzl=sample";
const ZALO_ANDROID_WEBVIEW_UA =
  "Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36 Zalo android/999";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const CHROME_ANDROID =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
const CHROME_DESKTOP =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";

describe("detectEnvironment", () => {
  it.each([
    [
      "Zalo on an iPhone via UA",
      ZALO_IPHONE_UA,
      "",
      { isZalo: true, platform: "ios" },
    ],
    [
      "Zalo on Android via Chrome Custom Tab query markers",
      ZALO_ANDROID_TAB_UA,
      ZALO_ANDROID_SEARCH,
      { isZalo: true, platform: "android" },
    ],
    [
      "Zalo on Android via WebView UA",
      ZALO_ANDROID_WEBVIEW_UA,
      "",
      { isZalo: true, platform: "android" },
    ],
    [
      "Safari on an iPhone",
      SAFARI_IPHONE,
      "",
      { isZalo: false, platform: "ios" },
    ],
    [
      "plain Chrome on Android without Zalo markers",
      CHROME_ANDROID,
      "",
      { isZalo: false, platform: "android" },
    ],
    [
      "a desktop browser",
      CHROME_DESKTOP,
      "",
      { isZalo: false, platform: "other" },
    ],
  ])("recognises %s", (_name, userAgent, search, expected) => {
    const environment = detectEnvironment(userAgent, search);
    expect(environment).toEqual(expected);
  });
});
