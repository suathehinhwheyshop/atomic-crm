import { ArrowLeft, Coins, Crown, Lock, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";

import { ENABLE_BANK_TRANSFER_QR } from "../config";
import { BRANCHES, isClearanceProduct, type BranchId } from "./catalog";
import {
  validateCheckout,
  type CheckoutDraft,
  type CheckoutErrors,
  type DeliveryMode,
  type PaymentMethod,
} from "./cart";
import { formatVnd } from "./format";
import { computeEarnedPoints, computeMaxRedeemablePoints } from "./loyalty";
import { shopMessages } from "./messages";
import { createIdempotencyKey } from "./orderApi";
import { ShopShell } from "./ShopShell";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

export function CheckoutPage() {
  const navigate = useNavigate();
  const { summary, orders, submitOrder } = useShop();
  const {
    loyalty,
    totalBalance,
    openZaloSheet,
    deactivateVip,
    recordOrderPoints,
  } = useLoyalty();
  const lastOrder = orders[0];
  const hasSavedRecipient =
    lastOrder !== undefined &&
    lastOrder.phone.length > 0 &&
    lastOrder.customerName.length > 0;

  const [phone, setPhone] = useState(
    () => (loyalty.isVip ? loyalty.vipPhone : lastOrder?.phone) ?? "",
  );
  const [customerName, setCustomerName] = useState(
    () => lastOrder?.customerName ?? "",
  );
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    () => lastOrder?.deliveryMode ?? "shipping",
  );
  const [address, setAddress] = useState(() => lastOrder?.address ?? "");
  const [pickupBranch, setPickupBranch] = useState<BranchId>(
    () => lastOrder?.pickupBranch ?? "hn",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() =>
    ENABLE_BANK_TRANSFER_QR ? "qr" : "cod",
  );
  const [note, setNote] = useState("");
  const [usePoints, setUsePoints] = useState(true);
  const [isEditingRecipient, setIsEditingRecipient] = useState(
    () => !hasSavedRecipient || loyalty.isVip,
  );
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [placedOrderCode, setPlacedOrderCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => createIdempotencyKey());

  if (placedOrderCode !== null) {
    return <Navigate to={`/don-hang/${placedOrderCode}`} replace />;
  }

  if (summary.lines.length === 0) {
    return <Navigate to="/gio-hang" replace />;
  }

  const hasClearanceItem = summary.lines.some((line) =>
    isClearanceProduct(line.product),
  );
  const vipSavings = summary.vipSavings;
  const clearanceSubtotal = summary.lines.reduce(
    (sum, line) =>
      isClearanceProduct(line.product) ? sum + line.lineTotal : sum,
    0,
  );
  const eligibleAfterPromo = Math.max(0, summary.total - clearanceSubtotal);
  const maxRedeemable = computeMaxRedeemablePoints(
    eligibleAfterPromo,
    totalBalance,
  );
  const pointsDiscount = loyalty.isZaloLinked && usePoints ? maxRedeemable : 0;
  const finalTotal = Math.max(0, summary.total - pointsDiscount);
  const estEarn = computeEarnedPoints(
    Math.max(0, eligibleAfterPromo - pointsDiscount),
  );
  const effectivePhone = loyalty.isVip ? loyalty.vipPhone : phone;

  const handleTogglePoints = () => {
    if (!loyalty.isZaloLinked) {
      openZaloSheet();
      return;
    }
    setUsePoints((prev) => !prev);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    const draft: CheckoutDraft = {
      phone: effectivePhone,
      customerName,
      deliveryMode,
      address,
      pickupBranch,
      paymentMethod,
      note,
    };
    const nextErrors = validateCheckout(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setIsEditingRecipient(true);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await submitOrder(draft, {
        pointsDiscount,
        idempotencyKey,
      });
      if (
        loyalty.isZaloLinked &&
        (pointsDiscount > 0 ||
          estEarn > 0 ||
          finalTotal > 0 ||
          summary.appliedCouponCode !== null)
      ) {
        recordOrderPoints({
          orderCode: created.code,
          redeemedPoints: pointsDiscount,
          earnedPoints: estEarn,
          orderTotal: finalTotal,
          usedVoucherCode: summary.appliedCouponCode,
        });
      }
      setPlacedOrderCode(created.code);
    } catch {
      setSubmitError(
        "Không gửi được đơn hàng, vui lòng kiểm tra mạng và bấm Đặt hàng lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const stickySubmit = (
    <div className="border-t border-line bg-card/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      {submitError && (
        <p
          role="alert"
          className="mb-2 rounded-lg bg-brand-weak px-2.5 py-1.5 text-xs font-semibold text-brand-ink"
        >
          {submitError}
        </p>
      )}
      <div className="flex items-center justify-between">
        <div>
          <span className="block text-[11px] text-muted">
            {shopMessages.checkout.summaryLine(
              summary.totalItems,
              summary.shakerGiftCount,
            )}{" "}
            · 0đ ship
          </span>
          <strong className="text-lg font-extrabold text-brand tabular-nums">
            {formatVnd(finalTotal)}
          </strong>
        </div>
        <button
          type="submit"
          form="checkout-form"
          disabled={isSubmitting}
          className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white active:opacity-85 disabled:opacity-60"
        >
          {isSubmitting ? "Đang gửi đơn..." : shopMessages.checkout.submitCta}
        </button>
      </div>
    </div>
  );

  return (
    <ShopShell
      showBottomTabs={false}
      showMiniCart={false}
      stickyBottom={stickySubmit}
    >
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-card px-2 py-2.5">
        <button
          type="button"
          onClick={() => navigate("/gio-hang")}
          aria-label={shopMessages.backButtonLabel}
          className="grid h-10 w-10 place-items-center rounded-full text-ink active:bg-paper"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-extrabold text-ink">
          {shopMessages.checkout.title}
        </h1>
      </header>

      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3 px-3.5 pt-3"
      >
        <section className="rounded-2xl border border-line bg-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">
              Thông tin nhận hàng
            </h2>
            {hasSavedRecipient && !isEditingRecipient && (
              <button
                type="button"
                onClick={() => setIsEditingRecipient(true)}
                className="text-xs font-semibold text-brand"
              >
                Thay đổi
              </button>
            )}
          </div>

          {!isEditingRecipient ? (
            <div className="mt-2.5 rounded-xl bg-[#f7f7f8] p-3 text-xs leading-relaxed">
              <strong className="block text-[13px] text-ink">
                {customerName} · {phone}
              </strong>
              {deliveryMode === "shipping" && address.trim().length > 0 && (
                <span className="text-muted">{address}</span>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1 flex items-center gap-1 text-xs font-semibold text-muted"
                >
                  <span>{shopMessages.checkout.phoneLabel}</span>
                  {loyalty.isVip && (
                    <span className="vip-badge inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-extrabold">
                      <Lock className="h-2.5 w-2.5" />
                      KHÓA VIP
                    </span>
                  )}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  readOnly={loyalty.isVip}
                  value={effectivePhone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={shopMessages.checkout.phonePlaceholder}
                  className={`h-11 w-full rounded-xl px-3.5 text-base font-medium focus:outline-none ${
                    loyalty.isVip
                      ? "border border-ink bg-paper font-bold text-ink"
                      : "bg-paper text-ink placeholder:text-[15px] placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-ink/15"
                  }`}
                />
                {loyalty.isVip && (
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted">
                    <span>Đơn Giá VIP bắt buộc giao đúng SĐT VIP.</span>
                    <button
                      type="button"
                      onClick={() => {
                        deactivateVip();
                        setPhone("");
                      }}
                      className="shrink-0 font-bold text-brand-ink underline"
                    >
                      Đặt hộ (giá thường)
                    </button>
                  </div>
                )}
                {errors.phone !== undefined && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {shopMessages.checkout.phoneError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  {shopMessages.checkout.nameLabel}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder={shopMessages.checkout.namePlaceholder}
                  className="h-11 w-full rounded-xl bg-paper px-3.5 text-base font-medium text-ink placeholder:text-[15px] placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-ink/15 focus:outline-none"
                />
                {errors.customerName !== undefined && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {shopMessages.checkout.nameError}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-paper p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setDeliveryMode("shipping")}
              className={`rounded-lg py-2 transition-colors ${
                deliveryMode === "shipping"
                  ? "bg-card text-ink shadow-2xs"
                  : "text-muted"
              }`}
            >
              {shopMessages.checkout.modeShipping} (0đ)
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMode("pickup")}
              className={`rounded-lg py-2 transition-colors ${
                deliveryMode === "pickup"
                  ? "bg-card text-ink shadow-2xs"
                  : "text-muted"
              }`}
            >
              {shopMessages.checkout.modePickup}
            </button>
          </div>

          {deliveryMode === "shipping" ? (
            isEditingRecipient || address.trim().length === 0 ? (
              <div className="mt-3">
                <label
                  htmlFor="checkout-address"
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  {shopMessages.checkout.addressLabel}
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder={shopMessages.checkout.addressPlaceholder}
                  className="w-full rounded-xl bg-paper p-3.5 text-base text-ink placeholder:text-[15px] placeholder:text-muted focus:ring-2 focus:ring-ink/15 focus:outline-none"
                />
                {errors.address !== undefined && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {shopMessages.checkout.addressError}
                  </p>
                )}
                <p className="mt-2 text-xs font-medium text-good">
                  {shopMessages.checkout.shippingTimeNote}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs font-medium text-good">
                {shopMessages.checkout.shippingTimeNote}
              </p>
            )
          ) : (
            <div className="mt-3 text-xs">
              <span className="mb-1.5 block font-semibold text-muted">
                {shopMessages.checkout.pickupBranchLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {BRANCHES.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setPickupBranch(branch.id)}
                    className={`rounded-xl border p-2.5 text-left font-semibold ${
                      pickupBranch === branch.id
                        ? "border-ink bg-paper/60 text-ink"
                        : "border-line text-muted"
                    }`}
                  >
                    {branch.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-muted">
                {shopMessages.checkout.pickupNote}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-card p-4">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.paymentHeading}
          </h2>

          <div className="mt-2.5 space-y-2 text-xs">
            {ENABLE_BANK_TRANSFER_QR && (
              <button
                type="button"
                onClick={() => setPaymentMethod("qr")}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${
                  paymentMethod === "qr" ? "border-ink" : "border-line"
                }`}
              >
                <span
                  className={`mt-0.5 h-4 w-4 shrink-0 rounded-full ${
                    paymentMethod === "qr"
                      ? "border-[5px] border-ink"
                      : "border-[1.5px] border-muted/40"
                  }`}
                />
                <div>
                  <strong className="block text-[13px] text-ink">
                    {shopMessages.checkout.payQrTitle}
                  </strong>
                  <span className="text-muted">
                    {shopMessages.checkout.payQrSub}
                  </span>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPaymentMethod("cod")}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${
                paymentMethod === "cod" ? "border-ink" : "border-line"
              }`}
            >
              <span
                className={`mt-0.5 h-4 w-4 shrink-0 rounded-full ${
                  paymentMethod === "cod"
                    ? "border-[5px] border-ink"
                    : "border-[1.5px] border-muted/40"
                }`}
              />
              <div>
                <strong className="block text-[13px] text-ink">
                  {shopMessages.checkout.payCodTitle}
                </strong>
                <span className="text-muted">
                  {shopMessages.checkout.payCodSub}
                </span>
              </div>
            </button>
          </div>

          <div className="mt-3">
            <label
              htmlFor="checkout-note"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              {shopMessages.checkout.noteLabel}
            </label>
            <input
              id="checkout-note"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={shopMessages.checkout.notePlaceholder}
              className="h-11 w-full rounded-xl bg-paper px-3.5 text-base text-ink placeholder:text-[15px] placeholder:text-muted focus:ring-2 focus:ring-ink/15 focus:outline-none"
            />
          </div>
        </section>

        {/* Loyalty points toggle + summary */}
        <section className="rounded-2xl border border-line bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Coins className="h-4 w-4 text-brand" />
                <span>Dùng điểm WheyShop trừ tiền</span>
              </div>
              <p className="mt-0.5 text-[11.5px] text-muted">
                {loyalty.isZaloLinked
                  ? eligibleAfterPromo < 1_000_000
                    ? `Số dư ${formatVnd(totalBalance)} · Áp dụng cho đơn hàng từ 1.000.000đ`
                    : `Số dư ${formatVnd(totalBalance)} · Tối đa đơn này: ${formatVnd(maxRedeemable)} (tối đa 10%, ≤ 100.000đ)`
                  : "Đăng nhập Zalo 1 chạm để kiểm tra và dùng điểm"}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={loyalty.isZaloLinked && usePoints}
              aria-label="Dùng điểm WheyShop trừ tiền"
              onClick={handleTogglePoints}
              className={`relative h-6.5 w-11 shrink-0 rounded-full transition-colors ${
                loyalty.isZaloLinked && usePoints ? "bg-brand" : "bg-[#d5d3dc]"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  loyalty.isZaloLinked && usePoints
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {hasClearanceItem && (
            <p className="mt-2 rounded-lg bg-paper px-2.5 py-1.5 text-[11px] text-muted">
              Lưu ý: Sản phẩm <strong>Hàng thanh lý</strong> không áp dụng tích
              điểm và không tính vào hạn mức đổi điểm.
            </p>
          )}

          <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs">
            <div className="flex justify-between text-muted">
              <dt>Tạm tính</dt>
              <dd className="font-semibold text-ink tabular-nums">
                {formatVnd(
                  vipSavings > 0 ? summary.regularSubtotal : summary.subtotal,
                )}
              </dd>
            </div>
            {vipSavings > 0 && (
              <div className="flex justify-between font-semibold text-ink">
                <dt className="inline-flex items-center gap-1.5">
                  <span className="vip-badge inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold">
                    <Crown className="h-2.5 w-2.5" />
                    VIP
                  </span>
                  Ưu đãi Giá VIP
                </dt>
                <dd className="text-good tabular-nums">
                  -{formatVnd(vipSavings)}
                </dd>
              </div>
            )}
            {summary.noGiftSavings > 0 && (
              <div className="flex justify-between font-semibold text-good">
                <dt>{shopMessages.cart.noGiftDiscountRow}</dt>
                <dd className="tabular-nums">
                  -{formatVnd(summary.noGiftSavings)}
                </dd>
              </div>
            )}
            {summary.couponSavings > 0 && summary.appliedCouponCode && (
              <div className="flex justify-between font-semibold text-good">
                <dt>
                  {shopMessages.cart.couponDiscountRow(
                    summary.appliedCouponCode,
                  )}
                </dt>
                <dd className="tabular-nums">
                  -{formatVnd(summary.couponSavings)}
                </dd>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between font-semibold text-good">
                <dt>Trừ điểm WheyShop</dt>
                <dd className="tabular-nums">-{formatVnd(pointsDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 font-bold text-ink">
              <dt>Tổng thanh toán</dt>
              <dd className="text-sm text-brand tabular-nums">
                {formatVnd(finalTotal)}
              </dd>
            </div>
          </dl>

          {estEarn > 0 && (
            <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-good-weak px-3 py-2 text-[11.5px] font-bold text-good">
              <Coins className="h-3.5 w-3.5 shrink-0" />
              <span>
                Điểm thưởng chờ nhận (+1% hàng chính): +{formatVnd(estEarn)}
              </span>
            </div>
          )}
        </section>

        <div className="flex items-start gap-2 rounded-xl border border-line bg-[#fafafa] px-3.5 py-2.5 text-xs text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          <span>{shopMessages.checkout.antiScamWarning}</span>
        </div>
      </form>
    </ShopShell>
  );
}
