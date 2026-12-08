import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { corsHeaders, OptionsMiddleware } from "../_shared/cors.ts";
import { supabaseAdmin } from "../_shared/supabaseAdmin.ts";

interface OrderLineInput {
  title: string;
  subtitle: string;
  quantity: number;
  lineTotal: number;
  isGift: boolean;
}

interface CreateOrderPayload {
  idempotencyKey: string;
  customerName: string;
  phone: string;
  deliveryMode: "shipping" | "pickup";
  address: string;
  pickupBranch: string;
  paymentMethod: "qr" | "cod";
  note: string;
  couponCode: string | null;
  isVip: boolean;
  subtotal: number;
  discountTotal: number;
  pointsUsed: number;
  total: number;
  lines: OrderLineInput[];
}

const BRANCH_LABELS: Record<string, string> = {
  hn: "Hà Nội",
  vinh: "Vinh",
  dn: "Đà Nẵng",
  hcm: "TP.HCM",
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const normalizeVnPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("84") && digits.length >= 10) {
    return "0" + digits.slice(2);
  }
  return digits;
};

const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const formatVnd = (amount: number): string =>
  `${Math.max(0, Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;

const generateOrderCode = (): string => {
  const now = new Date();
  const vnNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const mm = String(vnNow.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(vnNow.getUTCDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `WS-${mm}${dd}-${rand}`;
};

const splitCustomerName = (
  fullName: string,
): { firstName: string; lastName: string } => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { firstName: parts[0] ?? "Khach", lastName: "" };
  }
  return {
    firstName: parts[parts.length - 1],
    lastName: parts.slice(0, -1).join(" "),
  };
};

const validatePayload = (
  raw: unknown,
): { ok: true; data: CreateOrderPayload } | { ok: false; error: string } => {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid JSON payload" };
  }
  const obj = raw as Record<string, unknown>;
  const idempotencyKey = String(obj.idempotencyKey ?? "").trim();
  const customerName = String(obj.customerName ?? "").trim();
  const phone = normalizeVnPhone(String(obj.phone ?? ""));
  const deliveryMode = obj.deliveryMode === "pickup" ? "pickup" : "shipping";
  const address = String(obj.address ?? "").trim();
  const pickupBranch = String(obj.pickupBranch ?? "hn").trim() || "hn";
  const paymentMethod = obj.paymentMethod === "cod" ? "cod" : "qr";
  const note = String(obj.note ?? "")
    .trim()
    .slice(0, 500);
  const couponCode =
    typeof obj.couponCode === "string" && obj.couponCode.trim()
      ? obj.couponCode.trim().toUpperCase().slice(0, 32)
      : null;
  const isVip = Boolean(obj.isVip);

  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    return { ok: false, error: "Invalid idempotencyKey" };
  }
  if (customerName.length < 2 || customerName.length > 120) {
    return { ok: false, error: "Invalid customerName" };
  }
  if (!/^0\d{9,10}$/.test(phone)) {
    return { ok: false, error: "Invalid Vietnam phone number" };
  }
  if (deliveryMode === "shipping" && address.length < 4) {
    return { ok: false, error: "Shipping address is required" };
  }
  if (
    !Array.isArray(obj.lines) ||
    obj.lines.length === 0 ||
    obj.lines.length > 50
  ) {
    return { ok: false, error: "Order must contain 1 to 50 line items" };
  }

  const lines: OrderLineInput[] = [];
  for (const item of obj.lines) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid line item" };
    }
    const line = item as Record<string, unknown>;
    const title = String(line.title ?? "")
      .trim()
      .slice(0, 180);
    const subtitle = String(line.subtitle ?? "")
      .trim()
      .slice(0, 120);
    const quantity = Math.floor(Number(line.quantity ?? 0));
    const lineTotal = Math.max(0, Math.round(Number(line.lineTotal ?? 0)));
    const isGift = Boolean(line.isGift);
    if (!title || quantity < 1 || quantity > 99) {
      return { ok: false, error: "Invalid line item fields" };
    }
    lines.push({ title, subtitle, quantity, lineTotal, isGift });
  }

  const subtotal = Math.max(0, Math.round(Number(obj.subtotal ?? 0)));
  const discountTotal = Math.max(0, Math.round(Number(obj.discountTotal ?? 0)));
  const pointsUsed = Math.max(
    0,
    Math.min(100_000, Math.round(Number(obj.pointsUsed ?? 0))),
  );
  const total = Math.max(0, Math.round(Number(obj.total ?? 0)));

  return {
    ok: true,
    data: {
      idempotencyKey,
      customerName,
      phone,
      deliveryMode,
      address,
      pickupBranch,
      paymentMethod,
      note,
      couponCode,
      isVip,
      subtotal,
      discountTotal,
      pointsUsed,
      total,
      lines,
    },
  };
};

const upsertCrmContact = async (
  customerName: string,
  phone: string,
): Promise<number | null> => {
  try {
    const nowIso = new Date().toISOString();
    const { data: existing } = await supabaseAdmin
      .from("contacts")
      .select("id")
      .contains("phone_jsonb", [{ number: phone }])
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      await supabaseAdmin
        .from("contacts")
        .update({ last_seen: nowIso })
        .eq("id", existing.id);
      return Number(existing.id);
    }

    const { firstName, lastName } = splitCustomerName(customerName);
    const { data: inserted } = await supabaseAdmin
      .from("contacts")
      .insert({
        first_name: firstName,
        last_name: lastName,
        phone_jsonb: [{ number: phone, type: "Other" }],
        status: "hot",
        background: "Zalo Shop customer",
        first_seen: nowIso,
        last_seen: nowIso,
      })
      .select("id")
      .single();

    return inserted?.id ? Number(inserted.id) : null;
  } catch (err) {
    console.warn("shop-create-order: contact upsert skipped:", err);
    return null;
  }
};

const ensureLoyaltyAccount = async (
  phone: string,
  contactId: number | null,
): Promise<void> => {
  try {
    await supabaseAdmin.from("shop_loyalty_accounts").upsert(
      {
        phone,
        ...(contactId !== null ? { contact_id: contactId } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "phone", ignoreDuplicates: false },
    );
  } catch (err) {
    console.warn("shop-create-order: loyalty account upsert skipped:", err);
  }
};

const sendTelegramOrderAlert = async (
  code: string,
  order: CreateOrderPayload,
): Promise<boolean> => {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID")?.trim();
  if (!token || !chatId) {
    console.warn("shop-create-order: Telegram secrets not configured");
    return false;
  }

  const deliveryText =
    order.deliveryMode === "pickup"
      ? `Nhận tại cửa hàng (${BRANCH_LABELS[order.pickupBranch] ?? order.pickupBranch})`
      : `Giao tận nơi: ${escapeHtml(order.address)}`;

  const paymentText =
    order.paymentMethod === "cod"
      ? "Thanh toán khi nhận hàng (COD)"
      : "Chuyển khoản QR";

  const itemsText = order.lines
    .map((line) => {
      const sub = line.subtitle ? ` — ${escapeHtml(line.subtitle)}` : "";
      const price = line.isGift ? "Quà tặng" : formatVnd(line.lineTotal);
      return `• ${line.quantity}× ${escapeHtml(line.title)}${sub} (${price})`;
    })
    .join("\n");

  const lines: string[] = [
    `🛒 <b>ĐƠN ZALO SHOP MỚI #${escapeHtml(code)}</b>${order.isVip ? " 👑 <b>VIP</b>" : ""}`,
    `👤 ${escapeHtml(order.customerName)} — <code>${escapeHtml(order.phone)}</code>`,
    `🚚 ${deliveryText}`,
    `💳 ${paymentText}`,
    "",
    itemsText,
    "",
    `Tạm tính: ${formatVnd(order.subtotal)}`,
  ];

  if (order.discountTotal > 0) {
    lines.push(`Giảm giá: -${formatVnd(order.discountTotal)}`);
  }
  if (order.pointsUsed > 0) {
    lines.push(`Dùng điểm: -${formatVnd(order.pointsUsed)}`);
  }
  if (order.couponCode) {
    lines.push(`Mã giảm giá: <code>${escapeHtml(order.couponCode)}</code>`);
  }
  lines.push(`<b>Tổng thanh toán: ${formatVnd(order.total)}</b>`);
  if (order.note) {
    lines.push(`📝 Ghi chú: ${escapeHtml(order.note)}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      },
    );
    if (!res.ok) {
      console.warn("shop-create-order: Telegram HTTP", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("shop-create-order: Telegram send failed:", err);
    return false;
  } finally {
    clearTimeout(timeout);
  }
};

Deno.serve(async (req: Request) =>
  OptionsMiddleware(req, async (request) => {
    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return jsonResponse({ error: "Malformed JSON body" }, 400);
    }

    const parsed = validatePayload(rawBody);
    if (!parsed.ok) {
      return jsonResponse({ error: parsed.error }, 400);
    }
    const order = parsed.data;

    // 1. Idempotency check: return existing order on retry / double-tap.
    const { data: existingOrder } = await supabaseAdmin
      .from("shop_orders")
      .select("code, status, created_at, telegram_notified_at")
      .eq("idempotency_key", order.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      return jsonResponse({
        code: existingOrder.code,
        status: existingOrder.status,
        createdAt: existingOrder.created_at,
        telegramNotified: Boolean(existingOrder.telegram_notified_at),
        duplicate: true,
      });
    }

    // 2. Sync customer contact into Atomic CRM and ensure loyalty account.
    const contactId = await upsertCrmContact(order.customerName, order.phone);
    await ensureLoyaltyAccount(order.phone, contactId);

    // 3. Insert order with retry on rare random code collision.
    let savedCode: string | null = null;
    let savedCreatedAt = new Date().toISOString();
    let lastError: string | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const candidateCode = generateOrderCode();
      const { data: inserted, error } = await supabaseAdmin
        .from("shop_orders")
        .insert({
          code: candidateCode,
          idempotency_key: order.idempotencyKey,
          status: "pending",
          customer_name: order.customerName,
          phone: order.phone,
          delivery_mode: order.deliveryMode,
          address: order.address,
          pickup_branch: order.pickupBranch,
          payment_method: order.paymentMethod,
          note: order.note,
          coupon_code: order.couponCode,
          is_vip: order.isVip,
          subtotal: order.subtotal,
          discount_total: order.discountTotal,
          points_used: order.pointsUsed,
          total: order.total,
          lines: order.lines,
          contact_id: contactId,
        })
        .select("code, created_at")
        .single();

      if (!error && inserted) {
        savedCode = inserted.code;
        savedCreatedAt = inserted.created_at;
        break;
      }
      lastError = error?.message ?? "Failed to save order";
    }

    if (!savedCode) {
      return jsonResponse(
        { error: lastError ?? "Unable to create order" },
        500,
      );
    }

    // 4. Notify Telegram group; order stays saved even if Telegram is slow/down.
    const telegramNotified = await sendTelegramOrderAlert(savedCode, order);
    if (telegramNotified) {
      await supabaseAdmin
        .from("shop_orders")
        .update({ telegram_notified_at: new Date().toISOString() })
        .eq("code", savedCode);
    }

    return jsonResponse(
      {
        code: savedCode,
        status: "pending",
        createdAt: savedCreatedAt,
        contactId,
        telegramNotified,
      },
      201,
    );
  }),
);
