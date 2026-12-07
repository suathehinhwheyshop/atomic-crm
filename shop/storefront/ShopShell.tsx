import {
  Bolt,
  Home,
  LayoutGrid,
  MessageCircle,
  ReceiptText,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { ZALO_OA_ID, zaloOaChatUrl } from "../config";
import { formatVnd } from "./format";
import { LoyaltySheets } from "./LoyaltySheets";
import { shopMessages } from "./messages";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

interface ShopShellProps {
  children: ReactNode;
  showBottomTabs?: boolean;
  showMiniCart?: boolean;
  stickyBottom?: ReactNode;
}

export function ShopShell({
  children,
  showBottomTabs = true,
  showMiniCart = true,
  stickyBottom,
}: ShopShellProps) {
  const { summary, lastAddedNotice } = useShop();
  const { checkinStatus, toast } = useLoyalty();
  const { pathname } = useLocation();
  const oaChatHref = ZALO_OA_ID ? zaloOaChatUrl(ZALO_OA_ID) : "/don-hang";

  const hasFloatingCart = showMiniCart && summary.totalItems > 0;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-paper text-ink">
      {lastAddedNotice !== null && (
        <div
          role="status"
          className="fixed top-3 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 truncate rounded-full bg-ink/92 px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {shopMessages.card.addedToast}: {lastAddedNotice}
        </div>
      )}

      {toast !== null && (
        <div
          role="status"
          className={`fixed top-12 left-1/2 z-50 w-[min(22rem,92vw)] -translate-x-1/2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg ${
            toast.isVip ? "border border-[#f3d98b] bg-[#5c3d00]" : "bg-ink/95"
          }`}
        >
          {toast.text}
        </div>
      )}

      <LoyaltySheets />

      <main className="flex-1 pb-24">{children}</main>

      <div className="sticky bottom-0 z-30 mt-auto">
        {stickyBottom}

        {hasFloatingCart && (
          <div className="mx-3 mb-2 flex items-center justify-between rounded-xl bg-ink px-3.5 py-2.5 text-sm text-white shadow-lg">
            <span>
              <strong>
                {shopMessages.dock.miniCartItems(summary.totalItems)}
              </strong>{" "}
              · {formatVnd(summary.total)}
            </span>
            <Link
              to="/gio-hang"
              className="rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-white active:opacity-85"
            >
              {shopMessages.dock.viewCart}
            </Link>
          </div>
        )}

        {showBottomTabs && (
          <nav
            aria-label="Shop navigation"
            className="grid grid-cols-5 border-t border-line bg-card/98 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-[11px] font-medium backdrop-blur-xs"
          >
            <Link
              to="/"
              className={`flex flex-col items-center gap-0.5 py-1 ${
                pathname === "/" ? "font-bold text-brand-ink" : "text-muted"
              }`}
            >
              <Home
                className="h-5 w-5"
                strokeWidth={pathname === "/" ? 2.1 : 1.75}
              />
              <span>{shopMessages.dock.home}</span>
            </Link>

            <Link
              to="/danh-muc"
              className={`flex flex-col items-center gap-0.5 py-1 ${
                pathname.startsWith("/danh-muc")
                  ? "font-bold text-brand-ink"
                  : "text-muted"
              }`}
            >
              <LayoutGrid
                className="h-5 w-5"
                strokeWidth={pathname.startsWith("/danh-muc") ? 2.1 : 1.75}
              />
              <span>{shopMessages.dock.categories}</span>
            </Link>

            <a
              href={oaChatHref}
              className="flex flex-col items-center gap-0.5 py-1 text-muted active:text-ink"
            >
              <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
              <span>{shopMessages.dock.assistant}</span>
            </a>

            <Link
              to="/uu-dai"
              className={`flex flex-col items-center gap-0.5 py-1 ${
                pathname.startsWith("/uu-dai")
                  ? "font-bold text-brand-ink"
                  : "text-muted"
              }`}
            >
              <Bolt
                className="h-5 w-5"
                strokeWidth={pathname.startsWith("/uu-dai") ? 2.1 : 1.75}
              />
              <span>{shopMessages.dock.deals}</span>
            </Link>

            <Link
              to="/don-hang"
              className={`relative flex flex-col items-center gap-0.5 py-1 ${
                pathname.startsWith("/don-hang")
                  ? "font-bold text-brand-ink"
                  : "text-muted"
              }`}
            >
              <ReceiptText
                className="h-5 w-5"
                strokeWidth={pathname.startsWith("/don-hang") ? 2.1 : 1.75}
              />
              {checkinStatus === "ready" && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-4 h-2 w-2 rounded-full bg-brand"
                />
              )}
              <span>{shopMessages.dock.orders}</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
