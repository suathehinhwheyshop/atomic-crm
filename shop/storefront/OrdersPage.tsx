import { Check, Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { ENABLE_BANK_TRANSFER_QR, ZALO_OA_ID, zaloOaChatUrl } from "../config";
import { copyText } from "../device-check/clipboard";
import { BRANCHES } from "./catalog";
import { formatVnd } from "./format";
import { WalletCard } from "./LoyaltyWidgets";
import { shopMessages } from "./messages";
import { SampleQrSvg } from "./ProductArtwork";
import { ShopShell } from "./ShopShell";
import { useShop } from "./useShop";

export function OrdersPage() {
  const { code } = useParams();
  const { orders, markOrderTransferred } = useShop();
  const [copiedOrderCode, setCopiedOrderCode] = useState<string | null>(null);

  const activeOrder =
    code !== undefined
      ? orders.find((order) => order.code === code)
      : orders[0];

  const oaChatHref = ZALO_OA_ID ? zaloOaChatUrl(ZALO_OA_ID) : undefined;

  const handleCopyTransferNote = async (transferNote: string) => {
    const ok = await copyText(transferNote);
    if (ok) {
      setCopiedOrderCode(transferNote);
    }
  };

  return (
    <ShopShell showMiniCart={false}>
      <header className="sticky top-0 z-20 border-b border-line bg-card px-4 py-3">
        <h1 className="text-base font-extrabold text-ink">
          {shopMessages.orders.tabTitle}
        </h1>
      </header>

      {code === undefined && (
        <div className="px-3.5 pt-4">
          <WalletCard />
        </div>
      )}

      {activeOrder === undefined ? (
        <div className="mx-3.5 mt-6 rounded-2xl border border-line bg-card p-6 text-center">
          <p className="text-sm text-muted">{shopMessages.orders.empty}</p>
          <Link
            to="/danh-muc"
            className="mt-4 inline-block rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white"
          >
            {shopMessages.cart.browseButton}
          </Link>
        </div>
      ) : (
        <div className="space-y-3 px-3.5 pt-4">
          <section className="rounded-2xl border border-line bg-card p-4 text-center">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-good-weak text-good">
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h2 className="mt-2 text-lg font-extrabold text-ink">
              {shopMessages.orders.placedHeading(activeOrder.code)}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {shopMessages.orders.placedSub}
            </p>

            <div className="mt-3 grid grid-cols-4 gap-1 text-[11px] font-bold">
              {shopMessages.orders.steps.map((step, index) => {
                const isDone =
                  index === 0 ||
                  (index === 1 && activeOrder.transferConfirmedByCustomer);
                return (
                  <span
                    key={step}
                    className={`rounded-full py-1 ${
                      isDone ? "bg-good-weak text-good" : "bg-paper text-muted"
                    }`}
                  >
                    {step}
                  </span>
                );
              })}
            </div>
          </section>

          {ENABLE_BANK_TRANSFER_QR && activeOrder.paymentMethod === "qr" ? (
            <section className="rounded-2xl border border-line bg-card p-3.5">
              <span className="inline-block rounded-full bg-brand-weak px-2.5 py-0.5 text-[11px] font-bold text-brand-ink">
                {shopMessages.orders.qrDemoBadge}
              </span>

              <div className="mt-3 flex items-center gap-3.5">
                <SampleQrSvg label={`QR ${activeOrder.code}`} />
                <div className="min-w-0 flex-1 text-xs">
                  <span className="block text-muted">
                    {shopMessages.orders.amountLabel}
                  </span>
                  <strong className="block text-lg font-extrabold text-brand-ink">
                    {formatVnd(activeOrder.total)}
                  </strong>
                  <span className="mt-1.5 block text-muted">
                    {shopMessages.orders.transferNoteLabel}
                  </span>
                  <strong className="select-all text-sm font-extrabold text-ink">
                    {activeOrder.code.replace("-", "")}
                  </strong>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyTransferNote(activeOrder.code.replace("-", ""))
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-paper py-2.5 text-xs font-bold text-ink"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedOrderCode === activeOrder.code.replace("-", "")
                    ? shopMessages.orders.copiedNote
                    : shopMessages.orders.copyNoteButton}
                </button>

                <button
                  type="button"
                  disabled={activeOrder.transferConfirmedByCustomer}
                  onClick={() => markOrderTransferred(activeOrder.code)}
                  className="rounded-xl border border-brand bg-brand-weak py-2.5 text-xs font-bold text-brand-ink disabled:border-good disabled:bg-good-weak disabled:text-good"
                >
                  {activeOrder.transferConfirmedByCustomer
                    ? shopMessages.orders.markedTransferred
                    : shopMessages.orders.markTransferredButton}
                </button>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-line bg-card p-3.5 text-xs text-ink">
              {shopMessages.orders.codNotice}
            </section>
          )}

          {oaChatHref !== undefined && (
            <a
              href={oaChatHref}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0068ff] py-3 text-xs font-bold text-white shadow-2xs"
            >
              <MessageCircle className="h-4 w-4" />
              {shopMessages.orders.followInZalo}
            </a>
          )}

          <section className="rounded-2xl border border-line bg-card p-3.5 text-xs">
            <h3 className="text-sm font-extrabold text-ink">
              {shopMessages.orders.itemsHeading}
            </h3>
            <p className="mt-1 text-muted">
              {activeOrder.customerName} · {activeOrder.phone} ·{" "}
              {activeOrder.deliveryMode === "shipping"
                ? activeOrder.address
                : BRANCHES.find((b) => b.id === activeOrder.pickupBranch)
                    ?.label}
            </p>

            <ul className="mt-2.5 divide-y divide-line">
              {activeOrder.lines.map((line) => (
                <li
                  key={`${line.title}-${line.subtitle}`}
                  className="flex justify-between py-2"
                >
                  <div>
                    <strong className="text-ink">
                      {line.quantity} × {line.title}
                    </strong>
                    {line.subtitle.trim() !== "" && (
                      <span className="block text-muted">{line.subtitle}</span>
                    )}
                  </div>
                  <strong className={line.isGift ? "text-good" : "text-ink"}>
                    {formatVnd(line.lineTotal)}
                  </strong>
                </li>
              ))}
            </ul>
          </section>

          {orders.length > 1 && (
            <section className="rounded-2xl border border-line bg-card p-3.5 text-xs">
              <h3 className="text-sm font-extrabold text-ink">
                {shopMessages.orders.recentOrdersHeading}
              </h3>
              <div className="mt-2 space-y-1.5">
                {orders.map((order) => (
                  <Link
                    key={order.code}
                    to={`/don-hang/${order.code}`}
                    className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 font-semibold text-ink"
                  >
                    <span>{order.code}</span>
                    <span className="text-brand-ink">
                      {formatVnd(order.total)}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <Link
            to="/danh-muc"
            className="block rounded-xl border border-line bg-card py-2.5 text-center text-xs font-bold text-ink"
          >
            {shopMessages.orders.continueShopping}
          </Link>
        </div>
      )}
    </ShopShell>
  );
}
