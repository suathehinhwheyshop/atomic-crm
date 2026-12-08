const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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
  const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const mm = String(vnNow.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(vnNow.getUTCDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `WS-${mm}${dd}-${rand}`;
};

const splitCustomerName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { firstName: parts[0] ?? "Khach", lastName: "" };
  }
  return {
    firstName: parts[parts.length - 1],
    lastName: parts.slice(0, -1).join(" "),
  };
};

const restFetch = async (
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {},
) => {
  const baseUrl = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };
  if (init.prefer) headers["Prefer"] = init.prefer;
  const res = await fetch(`${baseUrl}/rest/v1/${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
};

const upsertCrmContact = async (
  customerName: string,
  phone: string,
): Promise<number | null> => {
  try {
    const nowIso = new Date().toISOString();
    const filter = encodeURIComponent(JSON.stringify([{ number: phone }]));
    const found = await restFetch(
      `contacts?select=id&phone_jsonb=cs.${filter}&limit=1`,
    );
    if (found.ok && Array.isArray(found.data) && found.data.length > 0) {
      const id = Number((found.data[0] as { id: number }).id);
      await restFetch(`contacts?id=eq.${id}`, {
        method: "PATCH",
        body: { last_seen: nowIso },
      });
      return id;
    }
    const { firstName, lastName } = splitCustomerName(customerName);
    const created = await restFetch("contacts?select=id", {
      method: "POST",
      prefer: "return=representation",
      body: {
        first_name: firstName,
        last_name: lastName,
        phone_jsonb: [{ number: phone, type: "Other" }],
        status: "hot",
        background: "Zalo Shop customer",
        first_seen: nowIso,
        last_seen: nowIso,
      },
    });
    if (created.ok && Array.isArray(created.data) && created.data.length > 0) {
      return Number((created.data[0] as { id: number }).id);
    }
    return null;
  } catch {
    return null;
  }
};

interface OrderLinePayload {
  title?: string;
  subtitle?: string;
  quantity?: number;
  lineTotal?: number;
  isGift?: boolean;
}

const sendTelegramOrderAlert = async (
  code: string,
  order: {
    customerName: string;
    phone: string;
    deliveryMode: string;
    address: string;
    pickupBranch: string;
    paymentMethod: string;
    note: string;
    couponCode: string | null;
    isVip: boolean;
    subtotal: number;
    discountTotal: number;
    pointsUsed: number;
    total: number;
    lines: OrderLinePayload[];
  },
): Promise<boolean> => {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID")?.trim();
  if (!token || !chatId) return false;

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
      const sub = line.subtitle
        ? ` — ${escapeHtml(String(line.subtitle))}`
        : "";
      const price = line.isGift
        ? "Quà tặng"
        : formatVnd(Number(line.lineTotal ?? 0));
      return `• ${line.quantity ?? 1}× ${escapeHtml(String(line.title ?? ""))}${sub} (${price})`;
    })
    .join("\n");

  const msg = [
    `🛒 <b>ĐƠN ZALO SHOP MỚI #${escapeHtml(code)}</b>${order.isVip ? " 👑 <b>VIP</b>" : ""}`,
    `👤 ${escapeHtml(order.customerName)} — <code>${escapeHtml(order.phone)}</code>`,
    `🚚 ${deliveryText}`,
    `💳 ${paymentText}`,
    "",
    itemsText,
    "",
    `Tạm tính: ${formatVnd(order.subtotal)}`,
    ...(order.discountTotal > 0
      ? [`Giảm giá: -${formatVnd(order.discountTotal)}`]
      : []),
    ...(order.pointsUsed > 0
      ? [`Dùng điểm: -${formatVnd(order.pointsUsed)}`]
      : []),
    ...(order.couponCode
      ? [`Mã giảm giá: <code>${escapeHtml(order.couponCode)}</code>`]
      : []),
    `<b>Tổng thanh toán: ${formatVnd(order.total)}</b>`,
    ...(order.note ? [`📝 Ghi chú: ${escapeHtml(order.note)}`] : []),
  ].join("\n");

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
          text: msg,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      },
    );
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let raw: Record<string, unknown>;
  try {
    raw = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Malformed JSON" }, 400);
  }

  const idempotencyKey = String(raw?.idempotencyKey ?? "").trim();
  const customerName = String(raw?.customerName ?? "").trim();
  const phone = normalizeVnPhone(String(raw?.phone ?? ""));
  const deliveryMode = raw?.deliveryMode === "pickup" ? "pickup" : "shipping";
  const address = String(raw?.address ?? "").trim();
  const pickupBranch = String(raw?.pickupBranch ?? "hn").trim() || "hn";
  const paymentMethod = raw?.paymentMethod === "cod" ? "cod" : "qr";
  const note = String(raw?.note ?? "")
    .trim()
    .slice(0, 500);
  const couponCode =
    typeof raw?.couponCode === "string" && raw.couponCode.trim()
      ? raw.couponCode.trim().toUpperCase().slice(0, 32)
      : null;
  const isVip = Boolean(raw?.isVip);
  const lines = Array.isArray(raw?.lines) ? raw.lines.slice(0, 50) : [];
  const subtotal = Math.max(0, Math.round(Number(raw?.subtotal ?? 0)));
  const discountTotal = Math.max(
    0,
    Math.round(Number(raw?.discountTotal ?? 0)),
  );
  const pointsUsed = Math.max(
    0,
    Math.min(100_000, Math.round(Number(raw?.pointsUsed ?? 0))),
  );
  const total = Math.max(0, Math.round(Number(raw?.total ?? 0)));

  if (
    idempotencyKey.length < 8 ||
    customerName.length < 2 ||
    !/^0\d{9,10}$/.test(phone) ||
    lines.length === 0
  ) {
    return jsonResponse({ error: "Invalid order payload" }, 400);
  }

  const existing = await restFetch(
    `shop_orders?select=code,status,created_at,telegram_notified_at&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`,
  );
  if (existing.ok && Array.isArray(existing.data) && existing.data.length > 0) {
    const row = existing.data[0] as Record<string, unknown>;
    return jsonResponse({
      code: row.code,
      status: row.status,
      createdAt: row.created_at,
      telegramNotified: Boolean(row.telegram_notified_at),
      duplicate: true,
    });
  }

  const contactId = await upsertCrmContact(customerName, phone);
  await restFetch("shop_loyalty_accounts?on_conflict=phone", {
    method: "POST",
    prefer: "resolution=merge-duplicates",
    body: {
      phone,
      ...(contactId !== null ? { contact_id: contactId } : {}),
      updated_at: new Date().toISOString(),
    },
  });

  let savedCode: string | null = null;
  let savedCreatedAt = new Date().toISOString();
  for (let i = 0; i < 3; i++) {
    const candidateCode = generateOrderCode();
    const inserted = await restFetch("shop_orders?select=code,created_at", {
      method: "POST",
      prefer: "return=representation",
      body: {
        code: candidateCode,
        idempotency_key: idempotencyKey,
        status: "pending",
        customer_name: customerName,
        phone,
        delivery_mode: deliveryMode,
        address,
        pickup_branch: pickupBranch,
        payment_method: paymentMethod,
        note,
        coupon_code: couponCode,
        is_vip: isVip,
        subtotal,
        discount_total: discountTotal,
        points_used: pointsUsed,
        total,
        lines,
        contact_id: contactId,
      },
    });
    if (
      inserted.ok &&
      Array.isArray(inserted.data) &&
      inserted.data.length > 0
    ) {
      const row = inserted.data[0] as { code: string; created_at: string };
      savedCode = row.code;
      savedCreatedAt = row.created_at;
      break;
    }
  }

  if (!savedCode) {
    return jsonResponse({ error: "Unable to save order" }, 500);
  }

  const telegramNotified = await sendTelegramOrderAlert(savedCode, {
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
    lines: lines as OrderLinePayload[],
  });
  if (telegramNotified) {
    await restFetch(`shop_orders?code=eq.${encodeURIComponent(savedCode)}`, {
      method: "PATCH",
      body: { telegram_notified_at: new Date().toISOString() },
    });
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
});
