import type { PlacedOrder } from "./cart";

export interface SubmitOrderRequest {
  idempotencyKey: string;
  order: PlacedOrder;
  couponCode: string | null;
  isVip: boolean;
  pointsUsed: number;
}

export interface SubmitOrderResult {
  synced: boolean;
  code: string;
  telegramNotified?: boolean;
}

const getSupabaseConfig = (): { url: string; anonKey: string } | null => {
  if (import.meta.env.MODE === "test") return null;
  const url = (import.meta.env.VITE_SUPABASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
};

export const isLiveOrderApiConfigured = (): boolean =>
  getSupabaseConfig() !== null;

export const createIdempotencyKey = (): string => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `ws-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export async function submitOrderToBackend(
  input: SubmitOrderRequest,
): Promise<SubmitOrderResult> {
  const config = getSupabaseConfig();
  if (config === null) {
    return { synced: false, code: input.order.code };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(
      `${config.url}/functions/v1/shop-create-order`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: config.anonKey,
          Authorization: `Bearer ${config.anonKey}`,
        },
        body: JSON.stringify({
          idempotencyKey: input.idempotencyKey,
          customerName: input.order.customerName,
          phone: input.order.phone,
          deliveryMode: input.order.deliveryMode,
          address: input.order.address,
          pickupBranch: input.order.pickupBranch,
          paymentMethod: input.order.paymentMethod,
          note: input.order.note,
          couponCode: input.couponCode,
          isVip: input.isVip,
          subtotal: input.order.subtotal,
          discountTotal: input.order.discountTotal,
          pointsUsed: input.pointsUsed,
          total: input.order.total,
          lines: input.order.lines,
        }),
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      throw new Error(`Order API HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      code?: string;
      telegramNotified?: boolean;
    };
    return {
      synced: true,
      code:
        typeof data.code === "string" && data.code.trim().length > 0
          ? data.code.trim()
          : input.order.code,
      telegramNotified: Boolean(data.telegramNotified),
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
