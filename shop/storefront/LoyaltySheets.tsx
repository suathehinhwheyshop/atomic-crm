import { Check, Crown, Gift, Sparkles, Ticket, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { formatVnd } from "./format";
import { VIP_MONTHLY_VOUCHER, VIP_SPEND_THRESHOLD } from "./loyalty";
import { useLoyalty } from "./useLoyalty";

export function LoyaltySheets() {
  const {
    loyalty,
    isZaloSheetOpen,
    isVipSheetOpen,
    isTierSheetOpen,
    isVipVoucherClaimedThisMonth,
    closeZaloSheet,
    closeVipSheet,
    openVipSheet,
    closeTierSheet,
    confirmZaloLink,
    activateVip,
    deactivateVip,
    claimVipMonthlyVoucher,
  } = useLoyalty();

  const [phoneInput, setPhoneInput] = useState(
    () => loyalty.vipPhone || "0912345678",
  );
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const handleVipSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = activateVip(phoneInput);
    setPhoneError(
      ok ? null : "Vui lòng nhập số điện thoại di động hợp lệ (10 số).",
    );
  };

  const spendDisplay = Math.min(loyalty.lifetimeSpend, VIP_SPEND_THRESHOLD);
  const remainingToVip = Math.max(
    0,
    VIP_SPEND_THRESHOLD - loyalty.lifetimeSpend,
  );

  return (
    <>
      {isZaloSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Đăng nhập nhanh bằng Zalo"
          onClick={closeZaloSheet}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl bg-card px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-extrabold text-ink">
                Đăng nhập nhanh bằng Zalo
              </h2>
              <button
                type="button"
                onClick={closeZaloSheet}
                aria-label="Đóng"
                className="grid h-8 w-8 place-items-center rounded-full bg-paper text-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Liên kết Zalo 1 chạm để lưu ví điểm WheyShop, điểm danh nhận
              +2.000đ mỗi ngày và tích lũy lên Hạng VIP.
            </p>
            <button
              type="button"
              onClick={confirmZaloLink}
              className="mt-4 w-full rounded-xl bg-[#0068ff] py-3 text-sm font-bold text-white active:opacity-90"
            >
              Tiếp tục bằng Zalo (1 chạm)
            </button>
            <button
              type="button"
              onClick={closeZaloSheet}
              className="mt-2 w-full rounded-xl bg-paper py-2.5 text-xs font-semibold text-ink active:opacity-80"
            >
              Để sau
            </button>
          </div>
        </div>
      )}

      {isVipSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kích hoạt Giá VIP WheyShop"
          onClick={closeVipSheet}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl bg-card px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl"
          >
            <div className="vip-surface mt-1 rounded-2xl p-3.5 text-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="vip-gold-text inline-flex items-center gap-1 text-[10.5px] font-extrabold tracking-widest uppercase">
                    <Crown className="h-3.5 w-3.5" />
                    WheyShop VIP Club
                  </span>
                  <h2 className="mt-1 text-base font-extrabold text-white">
                    Kích hoạt Giá VIP WheyShop
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeVipSheet}
                  aria-label="Đóng"
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/80">
                Dành cho khách có tổng hóa đơn tích lũy từ{" "}
                <strong className="vip-gold-text">
                  {formatVnd(VIP_SPEND_THRESHOLD)}
                </strong>
                . Nhập SĐT đã mua hàng để mở{" "}
                <strong className="vip-gold-text">Giá VIP</strong> và nhận{" "}
                <strong className="vip-gold-text">
                  Voucher {formatVnd(VIP_MONTHLY_VOUCHER.discount)}/tháng
                </strong>
                .
              </p>
            </div>

            <form onSubmit={handleVipSubmit} noValidate className="mt-4">
              <label
                htmlFor="vip-phone-input"
                className="mb-1 block text-xs font-semibold text-muted"
              >
                Số điện thoại VIP
              </label>
              <input
                id="vip-phone-input"
                type="tel"
                inputMode="tel"
                value={phoneInput}
                onChange={(event) => {
                  setPhoneInput(event.target.value);
                  setPhoneError(null);
                }}
                placeholder="0912345678"
                className="h-11 w-full rounded-xl border border-line bg-paper px-3.5 text-base font-semibold text-ink focus:border-[#c6973f] focus:outline-none"
              />
              {phoneError !== null && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {phoneError}
                </p>
              )}

              <button
                type="submit"
                className="vip-btn-gold mt-3.5 w-full rounded-xl py-3 text-sm font-extrabold active:opacity-90"
              >
                Kiểm tra &amp; mở Giá VIP
              </button>
            </form>

            {loyalty.isVip && (
              <button
                type="button"
                onClick={deactivateVip}
                className="mt-2 w-full rounded-xl bg-paper py-2.5 text-xs font-semibold text-ink active:opacity-80"
              >
                Chuyển về giá thường
              </button>
            )}
          </div>
        </div>
      )}

      {isTierSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hạng thẻ và ưu đãi thành viên"
          onClick={closeTierSheet}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-ink">
                  Hạng thẻ &amp; Ưu đãi thành viên
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Tích lũy tự động theo tổng lịch sử mua hàng tại WheyShop
                </p>
              </div>
              <button
                type="button"
                onClick={closeTierSheet}
                aria-label="Đóng"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Current spend progress */}
            <div className="mt-3 rounded-2xl border border-line bg-paper p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-muted">
                  Tổng chi tiêu tích lũy
                </span>
                <strong className="text-sm font-extrabold text-ink tabular-nums">
                  {formatVnd(loyalty.lifetimeSpend)}
                </strong>
              </div>
              <progress
                value={spendDisplay}
                max={VIP_SPEND_THRESHOLD}
                aria-label="Tiến độ lên hạng VIP"
                className="loyalty-progress mt-2 block h-2 w-full overflow-hidden rounded-full"
              />
              <p className="mt-1.5 text-[11.5px] text-muted">
                {loyalty.isVip
                  ? "Bạn đã đạt Hạng VIP WheyShop (tổng hóa đơn từ 5.000.000đ)."
                  : `Mua thêm ${formatVnd(remainingToVip)} để mở khóa Hạng VIP WheyShop.`}
              </p>
            </div>

            {/* Tier 1: Member */}
            <div className="mt-3 rounded-2xl border border-line bg-card p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-ink">
                  <Sparkles className="h-4 w-4 text-brand" />
                  Hạng Thành viên
                </span>
                <span className="rounded-full bg-paper px-2 py-0.5 text-[10.5px] font-bold text-muted">
                  {loyalty.isVip ? "Đã qua mốc" : "Hạng hiện tại"}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted">
                Tổng chi tiêu dưới {formatVnd(VIP_SPEND_THRESHOLD)}
              </p>
              <ul className="mt-2.5 space-y-1.5 text-[11.5px] text-ink">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" />
                  <span>Tích 1% điểm cho mỗi đơn hàng chính (1 điểm = 1đ)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" />
                  <span>Điểm danh mỗi ngày +2.000đ (tối đa 50.000đ/tháng)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" />
                  <span>
                    Đổi điểm tối đa 10% (≤ 100.000đ) cho đơn từ 1.000.000đ
                  </span>
                </li>
              </ul>
            </div>

            {/* Tier 2: VIP */}
            <div className="vip-surface mt-3 rounded-2xl p-4 text-xs text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="vip-gold-text inline-flex items-center gap-1.5 text-sm font-extrabold">
                  <Crown className="h-4 w-4" />
                  Hạng VIP WheyShop
                </span>
                <span className="vip-btn-gold rounded-full px-2.5 py-0.5 text-[10px] font-extrabold">
                  {loyalty.isVip ? "ĐANG ĐẠT" : "TỪ 5.000.000Đ"}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/75">
                Tổng hóa đơn tích lũy từ {formatVnd(VIP_SPEND_THRESHOLD)} trở
                lên
              </p>

              <ul className="mt-3 space-y-2 text-[12px] text-white/95">
                <li className="flex items-start gap-2">
                  <Ticket className="vip-gold-text mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong className="vip-gold-text">
                      Voucher VIP giảm {formatVnd(VIP_MONTHLY_VOUCHER.discount)}
                    </strong>{" "}
                    cho đơn từ {formatVnd(VIP_MONTHLY_VOUCHER.minSubtotal)} (1
                    lần mỗi tháng)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Crown className="vip-gold-text mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong className="vip-gold-text">Giá VIP riêng</strong>{" "}
                    toàn bộ sản phẩm chính
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Gift className="vip-gold-text mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Cộng dồn miễn phí giao hàng, bỏ quà -30.000đ, mã WSGG30 và
                    tích/đổi điểm 1%
                  </span>
                </li>
              </ul>

              <div className="mt-3.5">
                {loyalty.isVip ? (
                  <button
                    type="button"
                    onClick={claimVipMonthlyVoucher}
                    disabled={isVipVoucherClaimedThisMonth}
                    className="vip-btn-gold w-full rounded-xl py-2.5 text-xs font-extrabold active:opacity-90 disabled:opacity-75"
                  >
                    {isVipVoucherClaimedThisMonth
                      ? "Đã lưu Voucher VIP 100.000đ tháng này"
                      : "Nhận Voucher VIP 100.000đ tháng này"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      closeTierSheet();
                      openVipSheet();
                    }}
                    className="vip-btn-gold w-full rounded-xl py-2.5 text-xs font-extrabold active:opacity-90"
                  >
                    Nhập SĐT kiểm tra Hạng VIP
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
