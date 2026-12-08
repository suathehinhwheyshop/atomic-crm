import * as z from "zod/mini";

import type { KeyValueStore } from "../device-check/stores";

export const CHECKIN_DAILY_REWARD = 2_000;
export const CHECKIN_BUCKET_CAP = 50_000;
export const CHECKIN_MONTHLY_DAYS_CAP = 25;
export const ORDER_EARN_RATE = 0.01;
export const REDEEM_MIN_ORDER = 1_000_000;
export const REDEEM_MAX_RATE = 0.1;
export const REDEEM_MAX_AMOUNT = 100_000;
export const VIP_SPEND_THRESHOLD = 5_000_000;
export const VIP_MONTHLY_VOUCHER = {
  code: "VIP100",
  discount: 100_000,
  minSubtotal: 1_000_000,
} as const;

// Preview VIP discount rate until per-SKU VIP pricing arrives from Supabase.
const PREVIEW_VIP_DISCOUNT_RATE = 0.05;

export const computeVipPrice = (
  regularPrice: number,
  isClearance: boolean,
): number => {
  if (isClearance || regularPrice <= 0) return regularPrice;
  const step = regularPrice >= 200_000 ? 10_000 : 1_000;
  const discounted =
    Math.floor((regularPrice * (1 - PREVIEW_VIP_DISCOUNT_RATE)) / step) * step;
  if (discounted <= 0 || discounted >= regularPrice) return regularPrice;
  return discounted;
};

export const computeMaxRedeemablePoints = (
  eligibleAfterPromo: number,
  totalBalance: number,
): number => {
  if (eligibleAfterPromo < REDEEM_MIN_ORDER || totalBalance <= 0) return 0;
  const pctCap = Math.floor(eligibleAfterPromo * REDEEM_MAX_RATE);
  return Math.max(0, Math.min(totalBalance, pctCap, REDEEM_MAX_AMOUNT));
};

export const computeEarnedPoints = (finalEligiblePay: number): number => {
  if (finalEligiblePay <= 0) return 0;
  return Math.floor(finalEligiblePay * ORDER_EARN_RATE);
};

const ledgerEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  amount: z.number(),
  source: z.enum(["checkin", "order", "redeem"]),
});

export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;

const loyaltyStateSchema = z.object({
  isZaloLinked: z.boolean(),
  isVip: z.boolean(),
  vipPhone: z.string(),
  orderPoints: z.number(),
  checkinBucket: z.number(),
  checkinMonthKey: z.string(),
  checkinDaysThisMonth: z.number(),
  lastCheckinDate: z.nullable(z.string()),
  lifetimeSpend: z.optional(z.number()),
  vipVoucherClaimedMonth: z.optional(z.nullable(z.string())),
  ledger: z.array(ledgerEntrySchema),
});

export interface LoyaltyState {
  isZaloLinked: boolean;
  isVip: boolean;
  vipPhone: string;
  orderPoints: number;
  checkinBucket: number;
  checkinMonthKey: string;
  checkinDaysThisMonth: number;
  lastCheckinDate: string | null;
  lifetimeSpend: number;
  vipVoucherClaimedMonth: string | null;
  ledger: LedgerEntry[];
}

export const todayDateKey = (now = new Date()): string => {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const monthKeyOf = (dateKey: string): string => dateKey.slice(0, 7);

export const formatShortDate = (now = new Date()): string => {
  const d = String(now.getDate()).padStart(2, "0");
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
};

export const createInitialLoyaltyState = (now = new Date()): LoyaltyState => ({
  isZaloLinked: false,
  isVip: false,
  vipPhone: "",
  orderPoints: 0,
  checkinBucket: 0,
  checkinMonthKey: monthKeyOf(todayDateKey(now)),
  checkinDaysThisMonth: 0,
  lastCheckinDate: null,
  lifetimeSpend: 0,
  vipVoucherClaimedMonth: null,
  ledger: [],
});

export const readLoyaltyState = (
  store: KeyValueStore,
  now = new Date(),
): LoyaltyState => {
  const fallback = createInitialLoyaltyState(now);
  try {
    const raw = store.read();
    if (raw === null) return fallback;
    const parsed = loyaltyStateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fallback;
    const currentMonth = monthKeyOf(todayDateKey(now));
    const lifetimeSpend =
      parsed.data.lifetimeSpend ??
      (parsed.data.isVip ? VIP_SPEND_THRESHOLD : 0);
    const vipVoucherClaimedMonth = parsed.data.vipVoucherClaimedMonth ?? null;
    const normalized: LoyaltyState = {
      ...parsed.data,
      lifetimeSpend,
      vipVoucherClaimedMonth,
    };
    if (normalized.checkinMonthKey !== currentMonth) {
      return {
        ...normalized,
        checkinMonthKey: currentMonth,
        checkinDaysThisMonth: 0,
      };
    }
    return normalized;
  } catch {
    return fallback;
  }
};

export type CheckinStatus = "ready" | "done" | "capped";

export const getCheckinStatus = (
  state: LoyaltyState,
  now = new Date(),
): CheckinStatus => {
  const today = todayDateKey(now);
  if (state.lastCheckinDate === today) return "done";
  if (
    state.checkinBucket >= CHECKIN_BUCKET_CAP ||
    state.checkinDaysThisMonth >= CHECKIN_MONTHLY_DAYS_CAP
  ) {
    return "capped";
  }
  return "ready";
};

export const applyCheckin = (
  state: LoyaltyState,
  now = new Date(),
): { next: LoyaltyState; added: number; reason: "ok" | "done" | "capped" } => {
  const status = getCheckinStatus(state, now);
  if (status === "done") return { next: state, added: 0, reason: "done" };
  if (status === "capped") return { next: state, added: 0, reason: "capped" };

  const today = todayDateKey(now);
  const currentMonth = monthKeyOf(today);
  const daysThisMonth =
    state.checkinMonthKey === currentMonth ? state.checkinDaysThisMonth : 0;
  const room = Math.max(0, CHECKIN_BUCKET_CAP - state.checkinBucket);
  const added = Math.min(CHECKIN_DAILY_REWARD, room);

  if (added <= 0) return { next: state, added: 0, reason: "capped" };

  const entry: LedgerEntry = {
    id: `checkin-${today}`,
    title: "Điểm danh hôm nay",
    date: formatShortDate(now),
    amount: added,
    source: "checkin",
  };

  return {
    added,
    reason: "ok",
    next: {
      ...state,
      checkinBucket: state.checkinBucket + added,
      checkinMonthKey: currentMonth,
      checkinDaysThisMonth: Math.min(
        CHECKIN_MONTHLY_DAYS_CAP,
        daysThisMonth + 1,
      ),
      lastCheckinDate: today,
      ledger: [entry, ...state.ledger].slice(0, 30),
    },
  };
};

// Spend from the capped check-in bucket first so the customer frees up room to
// keep checking in, then spend from order points.
export const applyRedeemAndEarn = (
  state: LoyaltyState,
  input: {
    orderCode: string;
    redeemedPoints: number;
    earnedPoints: number;
    orderTotal?: number;
  },
  now = new Date(),
): LoyaltyState => {
  const redeem = Math.max(0, Math.round(input.redeemedPoints));
  const fromCheckin = Math.min(state.checkinBucket, redeem);
  const fromOrders = Math.min(state.orderPoints, redeem - fromCheckin);
  const actualRedeemed = fromCheckin + fromOrders;
  const dateLabel = formatShortDate(now);
  const addedSpend = Math.max(0, Math.round(input.orderTotal ?? 0));
  const nextSpend = state.lifetimeSpend + addedSpend;

  const newEntries: LedgerEntry[] = [];
  if (actualRedeemed > 0) {
    newEntries.push({
      id: `redeem-${input.orderCode}`,
      title: `Đổi điểm đơn ${input.orderCode}`,
      date: dateLabel,
      amount: -actualRedeemed,
      source: "redeem",
    });
  }
  if (input.earnedPoints > 0) {
    newEntries.push({
      id: `earn-${input.orderCode}`,
      title: `Tích 1% đơn ${input.orderCode} (chờ xác nhận)`,
      date: dateLabel,
      amount: input.earnedPoints,
      source: "order",
    });
  }

  return {
    ...state,
    isVip: state.isVip || nextSpend >= VIP_SPEND_THRESHOLD,
    lifetimeSpend: nextSpend,
    checkinBucket: state.checkinBucket - fromCheckin,
    orderPoints: state.orderPoints - fromOrders + input.earnedPoints,
    ledger: [...newEntries, ...state.ledger].slice(0, 30),
  };
};
