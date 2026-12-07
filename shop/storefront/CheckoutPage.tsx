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
import { useShop } from "./useShop";
import { ShopShell } from "./ShopShell";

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
    <div className="flex items-center justify-between border-t border-line bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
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
        className="rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white"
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
          onClick={() => navigate(-1)}
          aria-label={shopMessages.backButtonLabel}
          className="grid h-9 w-9 place-items-center rounded-full text-ink"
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
        <section className="rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.recipientHeading}
          </h2>

          <div className="mt-2.5 space-y-2.5 text-xs">
            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1 block font-semibold text-muted"
              >
                {shopMessages.checkout.phoneLabel}
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={shopMessages.checkout.phonePlaceholder}
                className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink focus:border-brand focus:outline-none"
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
                className="mb-1 block font-semibold text-muted"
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
                className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink focus:border-brand focus:outline-none"
              />
              {errors.customerName !== undefined && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {shopMessages.checkout.nameError}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.fulfillmentHeading}
          </h2>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-paper p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setDeliveryMode("shipping")}
              className={`rounded-lg py-2 ${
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
              className={`rounded-lg py-2 ${
                deliveryMode === "pickup"
                  ? "bg-card text-ink shadow-2xs"
                  : "text-muted"
              }`}
            >
              {shopMessages.checkout.modePickup}
            </button>
          </div>

          {deliveryMode === "shipping" ? (
            <div className="mt-3 text-xs">
              <label
                htmlFor="checkout-address"
                className="mb-1 block font-semibold text-muted"
              >
                {shopMessages.checkout.addressLabel}
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder={shopMessages.checkout.addressPlaceholder}
                className="w-full rounded-xl border border-line bg-paper p-3 text-sm text-ink focus:border-brand focus:outline-none"
              />
              {errors.address !== undefined && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {shopMessages.checkout.addressError}
                </p>
              )}
              <p className="mt-2 font-medium text-good">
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

        <section className="rounded-2xl border border-line bg-card p-3.5">
          <h2 className="text-sm font-extrabold text-ink">
            {shopMessages.checkout.paymentHeading}
          </h2>

          <div className="mt-2.5 space-y-2 text-xs">
            <button
              type="button"
              onClick={() => setPaymentMethod("qr")}
              className={`block w-full rounded-xl border p-3 text-left ${
                paymentMethod === "qr"
                  ? "border-brand bg-brand-weak/50"
                  : "border-line"
              }`}
            >
              <strong className="block text-[13px] text-ink">
                {shopMessages.checkout.payQrTitle}
              </strong>
              <span className="text-muted">
                {shopMessages.checkout.payQrSub}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("cod")}
              className={`block w-full rounded-xl border p-3 text-left ${
                paymentMethod === "cod"
                  ? "border-brand bg-brand-weak/50"
                  : "border-line"
              }`}
            >
              <strong className="block text-[13px] text-ink">
                {shopMessages.checkout.payCodTitle}
              </strong>
              <span className="text-muted">
                {shopMessages.checkout.payCodSub}
              </span>
            </button>
          </div>

          <div className="mt-3 text-xs">
            <label
              htmlFor="checkout-note"
              className="mb-1 block font-semibold text-muted"
            >
              {shopMessages.checkout.noteLabel}
            </label>
            <input
              id="checkout-note"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={shopMessages.checkout.notePlaceholder}
              className="h-9.5 w-full rounded-xl border border-line bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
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
