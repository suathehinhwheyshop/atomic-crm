import { ArrowLeft, ShieldAlert } from "lucide-react";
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
  const { summary, placeOrder } = useShop();

  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("shipping");
  const [address, setAddress] = useState("");
  const [pickupBranch, setPickupBranch] = useState<BranchId>("hn");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qr");
  const [note, setNote] = useState("");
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
    if (Object.keys(nextErrors).length > 0) return;

    const created = placeOrder(draft);
    setPlacedOrderCode(created.code);
  };

  const stickySubmit = (
    <div className="flex items-center justify-between border-t border-line bg-card/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs">
      <div>
        <span className="block text-xs text-muted">
          {shopMessages.checkout.summaryLine(
            summary.totalItems,
            summary.shakerGiftCount,
          )}
        </span>
        <strong className="text-lg font-extrabold text-brand-ink">
          {formatVnd(summary.total)}
        </strong>
      </div>
      <button
        type="submit"
        form="checkout-form"
        className="rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white active:opacity-85"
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
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-card px-2 py-2.5 shadow-[0_1px_0_var(--color-line)]">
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
        <section className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.recipientHeading}
          </h2>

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
                className="h-11 w-full rounded-xl bg-paper px-3.5 text-base font-medium text-ink placeholder:text-[15px] placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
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
                className="h-11 w-full rounded-xl bg-paper px-3.5 text-base font-medium text-ink placeholder:text-[15px] placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
              />
              {errors.customerName !== undefined && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {shopMessages.checkout.nameError}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.fulfillmentHeading}
          </h2>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-paper p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setDeliveryMode("shipping")}
              className={`rounded-lg py-2.5 transition-colors ${
                deliveryMode === "shipping"
                  ? "bg-card text-ink shadow-2xs"
                  : "text-muted"
              }`}
            >
              {shopMessages.checkout.modeShipping}
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMode("pickup")}
              className={`rounded-lg py-2.5 transition-colors ${
                deliveryMode === "pickup"
                  ? "bg-card text-ink shadow-2xs"
                  : "text-muted"
              }`}
            >
              {shopMessages.checkout.modePickup}
            </button>
          </div>

          {deliveryMode === "shipping" ? (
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
                className="w-full rounded-xl bg-paper p-3.5 text-base text-ink placeholder:text-[15px] placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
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
                        ? "border-brand bg-brand-weak/50 text-brand-ink"
                        : "border-line text-ink"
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

        <section className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgba(29,26,27,0.05)]">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.paymentHeading}
          </h2>

          <div className="mt-2.5 space-y-2 text-xs">
            <button
              type="button"
              onClick={() => setPaymentMethod("qr")}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${
                paymentMethod === "qr"
                  ? "border-brand bg-brand-weak/45"
                  : "border-line"
              }`}
            >
              <span
                className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                  paymentMethod === "qr" ? "border-brand" : "border-muted/40"
                }`}
              >
                {paymentMethod === "qr" && (
                  <span className="h-2 w-2 rounded-full bg-brand" />
                )}
              </span>
              <div>
                <strong className="block text-[13.5px] text-ink">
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
                paymentMethod === "cod"
                  ? "border-brand bg-brand-weak/45"
                  : "border-line"
              }`}
            >
              <span
                className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                  paymentMethod === "cod" ? "border-brand" : "border-muted/40"
                }`}
              >
                {paymentMethod === "cod" && (
                  <span className="h-2 w-2 rounded-full bg-brand" />
                )}
              </span>
              <div>
                <strong className="block text-[13.5px] text-ink">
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
              className="h-11 w-full rounded-xl bg-paper px-3.5 text-base text-ink placeholder:text-[15px] placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none"
            />
          </div>
        </section>

        <div className="flex items-start gap-2 rounded-xl bg-brand-weak px-3.5 py-2.5 text-xs font-semibold text-brand-ink">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{shopMessages.checkout.antiScamWarning}</span>
        </div>
      </form>
    </ShopShell>
  );
}
