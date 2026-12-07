import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";

import { BRANCHES, type BranchId } from "./catalog";
import {
  validateCheckout,
  type CheckoutDraft,
  type CheckoutErrors,
  type DeliveryMode,
  type PaymentMethod,
} from "./cart";
import { formatVnd } from "./format";
import { shopMessages } from "./messages";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

export function CheckoutPage() {
  const navigate = useNavigate();
  const { summary, orders, placeOrder } = useShop();
  const lastOrder = orders[0];
  const hasSavedRecipient =
    lastOrder !== undefined &&
    lastOrder.phone.length > 0 &&
    lastOrder.customerName.length > 0;

  const [phone, setPhone] = useState(() => lastOrder?.phone ?? "");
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qr");
  const [note, setNote] = useState("");
  const [isEditingRecipient, setIsEditingRecipient] = useState(
    () => !hasSavedRecipient,
  );
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [placedOrderCode, setPlacedOrderCode] = useState<string | null>(null);

  if (placedOrderCode !== null) {
    return <Navigate to={`/don-hang/${placedOrderCode}`} replace />;
  }

  if (summary.lines.length === 0) {
    return <Navigate to="/gio-hang" replace />;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const draft: CheckoutDraft = {
      phone,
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

    const created = placeOrder(draft);
    setPlacedOrderCode(created.code);
  };

  const stickySubmit = (
    <div className="flex items-center justify-between border-t border-line bg-card/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      <div>
        <span className="block text-[11px] text-muted">
          {shopMessages.checkout.summaryLine(
            summary.totalItems,
            summary.shakerGiftCount,
          )}{" "}
          · 0đ ship
        </span>
        <strong className="text-lg font-extrabold text-brand">
          {formatVnd(summary.total)}
        </strong>
      </div>
      <button
        type="submit"
        form="checkout-form"
        className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white active:opacity-85"
      >
        {shopMessages.checkout.submitCta}
      </button>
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
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  {shopMessages.checkout.phoneLabel}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={shopMessages.checkout.phonePlaceholder}
                  className="h-11 w-full rounded-xl bg-paper px-3.5 text-base font-medium text-ink placeholder:text-[15px] placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-ink/15 focus:outline-none"
                />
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

        <div className="flex items-start gap-2 rounded-xl border border-line bg-[#fafafa] px-3.5 py-2.5 text-xs text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          <span>{shopMessages.checkout.antiScamWarning}</span>
        </div>
      </form>
    </ShopShell>
  );
}
