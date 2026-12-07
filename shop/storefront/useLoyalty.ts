import { createContext, useContext } from "react";

import {
  cookieStore,
  localStorageStore,
  mirroredStore,
  type KeyValueStore,
} from "../device-check/stores";
import type { CheckinStatus, LoyaltyState } from "./loyalty";

export const DEFAULT_LOYALTY_STORE: KeyValueStore = mirroredStore(
  localStorageStore("ws.shop.loyalty"),
  cookieStore("ws_shop_loyalty"),
);

export interface LoyaltyContextValue {
  loyalty: LoyaltyState;
  totalBalance: number;
  checkinStatus: CheckinStatus;
  toast: { text: string; isVip: boolean } | null;
  isZaloSheetOpen: boolean;
  isVipSheetOpen: boolean;
  openZaloSheet: () => void;
  closeZaloSheet: () => void;
  openVipSheet: () => void;
  closeVipSheet: () => void;
  confirmZaloLink: () => void;
  triggerCheckin: () => void;
  activateVip: (phone: string) => boolean;
  deactivateVip: () => void;
  recordOrderPoints: (input: {
    orderCode: string;
    redeemedPoints: number;
    earnedPoints: number;
  }) => void;
}

export const LoyaltyContext = createContext<LoyaltyContextValue | null>(null);

export const useLoyalty = (): LoyaltyContextValue => {
  const ctx = useContext(LoyaltyContext);
  if (ctx === null) {
    throw new Error("useLoyalty must be used inside a LoyaltyProvider");
  }
  return ctx;
};
