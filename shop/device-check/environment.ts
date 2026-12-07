export type Platform = "ios" | "android" | "other";

export interface Environment {
  isZalo: boolean;
  platform: Platform;
}

const detectPlatform = (userAgent: string): Platform => {
  if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
  if (/android/i.test(userAgent)) return "android";
  return "other";
};

const hasZaloQueryMarker = (search: string): boolean => {
  if (search === "") return false;
  const params = new URLSearchParams(search);
  return (
    params.has("zarsrc") ||
    params.has("gidzl") ||
    params.get("utm_source")?.toLowerCase() === "zalo"
  );
};

// Verified on real phones on 2026-12-07:
// - iPhone (iOS 18.7) sends "Zalo iOS/261102804" in the user agent AND appends
//   ?zarsrc=30&utm_source=zalo...
// - Android opens links in a Chromium tab with a reduced user agent
//   ("Android 10; K ... Chrome/158.0.0.0 Mobile Safari/537.36") WITHOUT a
//   "Zalo" token in the UA, appending ?zarsrc=30&utm_source=zalo&gidzl=...
export const detectEnvironment = (
  userAgent: string,
  search = "",
): Environment => ({
  isZalo: /zalo/i.test(userAgent) || hasZaloQueryMarker(search),
  platform: detectPlatform(userAgent),
});
