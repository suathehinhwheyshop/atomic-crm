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

// Assumption to confirm on real devices: Zalo's in-app browser puts a "Zalo"
// token in its user agent. The report always carries the raw user agent, so
// this rule can be corrected from what the phones actually send.
export const detectEnvironment = (userAgent: string): Environment => ({
  isZalo: /zalo/i.test(userAgent),
  platform: detectPlatform(userAgent),
});
