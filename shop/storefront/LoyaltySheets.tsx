import { Crown, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { useLoyalty } from "./useLoyalty";

export function LoyaltySheets() {
  const {
    loyalty,
    isZaloSheetOpen,
    isVipSheetOpen,
    closeZaloSheet,
    closeVipSheet,
    confirmZaloLink,
    activateVip,
    deactivateVip,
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
              Liên kết tài khoản Zalo 1 chạm để lưu ví điểm WheyShop, điểm danh
              nhận +2.000đ mỗi ngày và dùng điểm trừ tiền khi đặt hàng. Mua
              thường không cần đăng nhập.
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
              <p className="mt-2 text-[11.5px] leading-relaxed text-white/75">
                Nhập SĐT đã mua tại WheyShop để mở khóa{" "}
                <strong className="vip-gold-text">Giá VIP</strong> toàn bộ sản
                phẩm chính — cộng dồn miễn phí giao hàng, bỏ quà -30.000đ, mã
                WSGG30 và tích/đổi điểm.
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
    </>
  );
}
