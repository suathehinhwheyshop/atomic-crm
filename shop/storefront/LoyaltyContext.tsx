import { useEffect, useMemo, useState, type ReactNode } from "react";

import type { KeyValueStore } from "../device-check/stores";
import { normalizePhone } from "./cart";
import {
  applyCheckin,
  applyRedeemAndEarn,
  getCheckinStatus,
  readLoyaltyState,
  type LoyaltyState,
} from "./loyalty";
import {
  DEFAULT_LOYALTY_STORE,
  LoyaltyContext,
  type LoyaltyContextValue,
} from "./useLoyalty";

const VN_PHONE_PATTERN = /^0[35789]\d{8}$/;

export function LoyaltyProvider({
  store = DEFAULT_LOYALTY_STORE,
  children,
}: {
  store?: KeyValueStore;
  children: ReactNode;
}) {
  const [loyalty, setLoyalty] = useState<LoyaltyState>(() =>
    readLoyaltyState(store),
  );
  const [isZaloSheetOpen, setIsZaloSheetOpen] = useState(false);
  const [isVipSheetOpen, setIsVipSheetOpen] = useState(false);
  const [pendingCheckin, setPendingCheckin] = useState(false);
  const [toast, setToast] = useState<{ text: string; isVip: boolean } | null>(
    null,
  );

  useEffect(() => {
    try {
      store.write(JSON.stringify(loyalty));
    } catch {
      // Keep state in memory when browser storage is unavailable.
    }
  }, [store, loyalty]);

  useEffect(() => {
    if (toast === null) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (text: string, isVip = false) => setToast({ text, isVip });

  const totalBalance = loyalty.checkinBucket + loyalty.orderPoints;
  const checkinStatus = getCheckinStatus(loyalty);

  const value = useMemo<LoyaltyContextValue>(
    () => ({
      loyalty,
      totalBalance,
      checkinStatus,
      toast,
      isZaloSheetOpen,
      isVipSheetOpen,
      openZaloSheet: () => setIsZaloSheetOpen(true),
      closeZaloSheet: () => {
        setPendingCheckin(false);
        setIsZaloSheetOpen(false);
      },
      openVipSheet: () => setIsVipSheetOpen(true),
      closeVipSheet: () => setIsVipSheetOpen(false),
      confirmZaloLink: () => {
        setIsZaloSheetOpen(false);
        setLoyalty((current) => {
          const linked = { ...current, isZaloLinked: true };
          if (!pendingCheckin) {
            showToast("Đã liên kết tài khoản Zalo 1 chạm thành công.");
            return linked;
          }
          const result = applyCheckin(linked);
          if (result.reason === "ok") {
            showToast("Đã cộng +2.000đ điểm danh vào ví WheyShop.");
          } else if (result.reason === "capped") {
            showToast(
              "Bình điểm danh đã chạm trần 50.000đ. Dùng bớt khi đặt đơn để tích tiếp nhé.",
            );
          }
          return result.next;
        });
        setPendingCheckin(false);
      },
      triggerCheckin: () => {
        if (!loyalty.isZaloLinked) {
          setPendingCheckin(true);
          setIsZaloSheetOpen(true);
          return;
        }
        const result = applyCheckin(loyalty);
        if (result.reason === "ok") {
          setLoyalty(result.next);
          showToast("Đã cộng +2.000đ điểm danh vào ví WheyShop.");
        } else if (result.reason === "capped") {
          showToast(
            "Bình điểm danh đã chạm trần 50.000đ. Dùng bớt khi đặt đơn để tích tiếp nhé.",
          );
        }
      },
      activateVip: (rawPhone) => {
        const cleaned = normalizePhone(rawPhone);
        if (!VN_PHONE_PATTERN.test(cleaned)) {
          return false;
        }
        setLoyalty((current) => ({
          ...current,
          isVip: true,
          vipPhone: cleaned,
        }));
        setIsVipSheetOpen(false);
        showToast(
          "Bạn đã mở Giá VIP WheyShop — toàn bộ giá đã được cập nhật.",
          true,
        );
        return true;
      },
      deactivateVip: () => {
        setLoyalty((current) => ({ ...current, isVip: false }));
        setIsVipSheetOpen(false);
        showToast("Đã chuyển về giá thường để nhập SĐT người nhận khác.");
      },
      recordOrderPoints: (input) => {
        setLoyalty((current) => applyRedeemAndEarn(current, input));
      },
    }),
    [
      loyalty,
      totalBalance,
      checkinStatus,
      toast,
      isZaloSheetOpen,
      isVipSheetOpen,
      pendingCheckin,
    ],
  );

  return (
    <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>
  );
}
