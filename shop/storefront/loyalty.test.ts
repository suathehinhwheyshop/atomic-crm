import { describe, expect, it } from "vitest";

import { memoryStore, refusingStore } from "../device-check/memoryStore";
import {
  CHECKIN_BUCKET_CAP,
  CHECKIN_DAILY_REWARD,
  applyCheckin,
  applyRedeemAndEarn,
  computeEarnedPoints,
  computeMaxRedeemablePoints,
  computeVipPrice,
  createInitialLoyaltyState,
  getCheckinStatus,
  readLoyaltyState,
} from "./loyalty";

describe("loyalty check-in rules", () => {
  it("awards 2,000 VND once per day and prevents double check-in on the same day", () => {
    const day1 = new Date("2026-12-07T09:00:00");
    const initial = createInitialLoyaltyState(day1);

    const first = applyCheckin(initial, day1);
    expect(first.reason).toBe("ok");
    expect(first.added).toBe(CHECKIN_DAILY_REWARD);
    expect(first.next.checkinBucket).toBe(2_000);
    expect(first.next.checkinDaysThisMonth).toBe(1);
    expect(getCheckinStatus(first.next, day1)).toBe("done");

    const second = applyCheckin(first.next, day1);
    expect(second.reason).toBe("done");
    expect(second.added).toBe(0);
    expect(second.next.checkinBucket).toBe(2_000);
  });

  it("caps the check-in bucket at 50,000 VND and unlocks after points are spent", () => {
    const day = new Date("2026-12-07T09:00:00");
    const full = {
      ...createInitialLoyaltyState(day),
      checkinBucket: CHECKIN_BUCKET_CAP,
      checkinDaysThisMonth: 10,
    };

    expect(getCheckinStatus(full, day)).toBe("capped");
    expect(applyCheckin(full, day).reason).toBe("capped");

    // Spending 20,000 VND drains the check-in bucket first, freeing room.
    const afterOrder = applyRedeemAndEarn(
      { ...full, orderPoints: 30_000 },
      { orderCode: "WS-1024", redeemedPoints: 20_000, earnedPoints: 15_000 },
      day,
    );
    expect(afterOrder.checkinBucket).toBe(30_000);
    expect(afterOrder.orderPoints).toBe(45_000);
    expect(getCheckinStatus(afterOrder, day)).toBe("ready");
  });
});

describe("points redemption, earning, and VIP pricing", () => {
  it("enforces 1,000,000 VND minimum order and 10% cap on post-voucher total", () => {
    expect(computeMaxRedeemablePoints(999_000, 50_000)).toBe(0);
    expect(computeMaxRedeemablePoints(1_000_000, 80_000)).toBe(80_000);
    // 2,000,000 - WSGG30 (30,000) = 1,970,000 -> 10% = 197,000 -> pay 1,773,000
    expect(computeMaxRedeemablePoints(1_970_000, 250_000)).toBe(197_000);
    expect(1_970_000 - computeMaxRedeemablePoints(1_970_000, 250_000)).toBe(
      1_773_000,
    );
    expect(computeMaxRedeemablePoints(2_000_000, 42_000)).toBe(42_000);
    expect(computeEarnedPoints(2_150_000)).toBe(21_500);
  });

  it("uses explicit VIP price only on non-clearance items when lower than retail", () => {
    expect(computeVipPrice(1_500_000, false, 1_430_000)).toBe(1_430_000);
    expect(computeVipPrice(1_500_000, false, 1_500_000)).toBe(1_500_000);
    expect(computeVipPrice(1_500_000, false, undefined)).toBe(1_500_000);
    expect(computeVipPrice(680_000, true, 600_000)).toBe(680_000);
  });

  it("falls back cleanly when browser storage is unreadable or broken", () => {
    const now = new Date("2026-12-07T09:00:00");
    expect(readLoyaltyState(refusingStore(), now).checkinBucket).toBe(0);
    expect(readLoyaltyState(memoryStore("{invalid"), now).checkinBucket).toBe(
      0,
    );
  });
});
