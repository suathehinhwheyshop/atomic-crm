import {
  ArrowRight,
  CalendarCheck2,
  Check,
  ChevronRight,
  Coins,
  Crown,
  Wallet,
} from "lucide-react";
import { Link } from "react-router";

import { ENABLE_VIP_PRICING } from "../config";
import { formatVnd } from "./format";
import {
  CHECKIN_BUCKET_CAP,
  CHECKIN_MONTHLY_DAYS_CAP,
  REDEEM_MAX_AMOUNT,
  REDEEM_MIN_ORDER,
  VIP_SPEND_THRESHOLD,
} from "./loyalty";
import { useLoyalty } from "./useLoyalty";
import { useShop } from "./useShop";

export function CheckinWidget() {
  const { loyalty, totalBalance, checkinStatus, triggerCheckin } = useLoyalty();

  if (checkinStatus === "done") {
    return (
      <Link
        to="/don-hang"
        className="mx-3.5 mt-3 flex items-center justify-between rounded-xl border border-[#c6e8d0] bg-good-weak px-3.5 py-2.5 text-xs font-bold text-good active:opacity-85"
      >
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-4 w-4" strokeWidth={2.5} />
          Đã điểm danh hôm nay (+2.000đ)
        </span>
        <span className="inline-flex items-center gap-0.5">
          Ví: {formatVnd(totalBalance)}
          <ChevronRight className="h-4 w-4" />
        </span>
      </Link>
    );
  }

  const isCapped = checkinStatus === "capped";

  return (
    <section
      aria-label="Điểm danh hằng ngày"
      className="mx-3.5 mt-3 rounded-2xl border border-[#e7e2da] bg-card p-3.5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-ink">
            <CalendarCheck2 className="h-4 w-4 shrink-0 text-[#9c6e18]" />
            <span>
              {isCapped
                ? "Bình điểm danh đã đầy 50.000đ"
                : "Điểm danh nhận +2.000đ"}
            </span>
          </div>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {isCapped
              ? "Đặt đơn dùng bớt điểm để mở khoá tích +2.000đ/ngày tiếp."
              : "Tích tối đa 50.000đ/tháng · Trừ thẳng vào đơn từ 1.000.000đ"}
          </p>
        </div>

        <button
          type="button"
          onClick={triggerCheckin}
          disabled={isCapped}
          className="shrink-0 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-white active:opacity-85 disabled:bg-[#d4d2d9] disabled:text-[#75727b]"
        >
          {isCapped ? "Đã đầy" : "Điểm danh"}
        </button>
      </div>

      <div className="mt-2.5">
        <div className="mb-1 flex justify-between text-[11px] text-muted">
          <span>
            Bình điểm danh:{" "}
            <strong className="text-ink">
              {formatVnd(loyalty.checkinBucket)}
            </strong>{" "}
            / 50.000đ
          </span>
          <span>
            Tháng này: {loyalty.checkinDaysThisMonth}/{CHECKIN_MONTHLY_DAYS_CAP}{" "}
            ngày
          </span>
        </div>
        <progress
          value={loyalty.checkinBucket}
          max={CHECKIN_BUCKET_CAP}
          aria-label="Tiến độ bình điểm danh"
          className="loyalty-progress block h-1.5 w-full overflow-hidden rounded-full"
        />
      </div>
    </section>
  );
}

export function VipStrip({ compact = false }: { compact?: boolean }) {
  const { loyalty, openVipSheet } = useLoyalty();
  if (!ENABLE_VIP_PRICING) return null;

  return (
    <button
      type="button"
      onClick={openVipSheet}
      className={`vip-strip flex w-full items-center justify-between gap-2.5 rounded-2xl px-3.5 py-3 text-left text-xs text-white active:opacity-90 ${
        compact ? "" : "mx-3.5 mt-2.5 w-[calc(100%-1.75rem)]"
      }`}
    >
      <span className="inline-flex min-w-0 items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#f3d794]/40 bg-[#f3d794]/12">
          <Crown className="vip-gold-text h-4 w-4" />
        </span>
        {loyalty.isVip ? (
          <span className="min-w-0">
            <strong className="vip-gold-text block truncate text-[12.5px] tracking-wide">
              WHEYSHOP VIP · {loyalty.vipPhone}
            </strong>
            <span className="block truncate text-[11px] text-white/75">
              Đang mở đặc quyền Giá VIP toàn bộ sản phẩm chính
            </span>
          </span>
        ) : (
          <span className="min-w-0">
            <strong className="vip-gold-text block truncate text-[12.5px]">
              Đặc quyền Giá VIP WheyShop
            </strong>
            <span className="block truncate text-[11px] text-white/75">
              Nhập SĐT thành viên để mở khóa giá ưu đãi riêng
            </span>
          </span>
        )}
      </span>
      <span
        className={`inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold ${
          loyalty.isVip
            ? "border border-[#f3d794]/40 bg-white/10 text-[#f3d794]"
            : "vip-btn-gold"
        }`}
      >
        {loyalty.isVip ? "Đổi" : "Mở VIP"}
        <ChevronRight className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

export function WalletCard() {
  const {
    loyalty,
    totalBalance,
    checkinStatus,
    openZaloSheet,
    openTierSheet,
    triggerCheckin,
  } = useLoyalty();
  const { summary } = useShop();
  const pct = Math.min(
    100,
    Math.round((loyalty.checkinBucket / CHECKIN_BUCKET_CAP) * 100),
  );
  const hasItemsInCart = summary.totalItems > 0;
  const spendProgress = Math.min(loyalty.lifetimeSpend, VIP_SPEND_THRESHOLD);
  const remainingToVip = Math.max(
    0,
    VIP_SPEND_THRESHOLD - loyalty.lifetimeSpend,
  );

  return (
    <div className="space-y-3">
      <section className="vip-surface rounded-2xl p-4 text-white">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#ffe08a]/90 uppercase">
            <Wallet className="h-3.5 w-3.5" />
            {loyalty.isVip ? "Ví điểm VIP WheyShop" : "Ví điểm WheyShop"}
          </span>
          {ENABLE_VIP_PRICING && (
            <button
              type="button"
              onClick={openTierSheet}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide active:opacity-85 ${
                loyalty.isVip
                  ? "vip-btn-gold"
                  : "border border-[#ffe08a]/45 bg-[#ffe08a]/12 text-[#ffe08a]"
              }`}
            >
              <Crown className="h-3 w-3" />
              {loyalty.isVip ? "HẠNG VIP · ƯU ĐÃI ›" : "HẠNG THÀNH VIÊN ›"}
            </button>
          )}
        </div>

        <div className="vip-gold-text mt-2 text-[28px] leading-tight font-extrabold tracking-tight tabular-nums">
          {loyalty.isZaloLinked ? formatVnd(totalBalance) : "0đ"}
        </div>
        <div className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-white/75">
          <p>1 điểm = 1đ</p>
          <p>
            Đổi điểm tối đa 10% (≤ {formatVnd(REDEEM_MAX_AMOUNT)}) cho đơn hàng
            bất kỳ từ {formatVnd(REDEEM_MIN_ORDER)}
          </p>
        </div>

        {ENABLE_VIP_PRICING && (
          <button
            type="button"
            onClick={openTierSheet}
            className="mt-3 block w-full rounded-xl border border-[#ffe08a]/25 bg-white/6 p-3 text-left active:bg-white/10"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-white/80">
                Tích lũy lịch sử mua:{" "}
                <strong className="text-white tabular-nums">
                  {formatVnd(loyalty.lifetimeSpend)}
                </strong>{" "}
                / {formatVnd(VIP_SPEND_THRESHOLD)}
              </span>
              <span className="vip-gold-text inline-flex shrink-0 items-center font-bold">
                Ưu đãi
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>
            <progress
              value={spendProgress}
              max={VIP_SPEND_THRESHOLD}
              aria-label="Tiến độ tích lũy lên hạng VIP"
              className="vip-tier-progress mt-2 block h-1.5 w-full overflow-hidden rounded-full"
            />
            <span className="mt-1.5 block text-[10.5px] text-white/75">
              {loyalty.isVip
                ? "Đang ở Hạng VIP · Hưởng Giá VIP & Voucher 100.000đ mỗi tháng"
                : `Còn ${formatVnd(remainingToVip)} để lên Hạng VIP (nhận Giá VIP + Voucher 100.000đ/tháng)`}
            </span>
          </button>
        )}

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-[#ffe08a]/20 bg-white/6 px-3 py-2 text-[11px]">
            <span className="text-white/70">Từ đơn hàng (1%)</span>
            <strong className="mt-0.5 block text-sm text-white tabular-nums">
              {loyalty.isZaloLinked ? formatVnd(loyalty.orderPoints) : "0đ"}
            </strong>
          </div>
          <div className="rounded-xl border border-[#ffe08a]/20 bg-white/6 px-3 py-2 text-[11px]">
            <span className="text-white/70">Bình điểm danh ({pct}%)</span>
            <strong className="mt-0.5 block text-sm text-white tabular-nums">
              {loyalty.isZaloLinked
                ? `${formatVnd(loyalty.checkinBucket)} / ${formatVnd(CHECKIN_BUCKET_CAP)}`
                : `0đ / ${formatVnd(CHECKIN_BUCKET_CAP)}`}
            </strong>
          </div>
        </div>

        {/* Direct points redemption action block inside Wallet */}
        <div className="mt-3 rounded-xl border border-[#ffe08a]/25 bg-black/25 p-3">
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#ffe08a]">
              <Coins className="h-3.5 w-3.5 shrink-0" />
              Đổi điểm trừ tiền đơn hàng
            </span>
            {loyalty.isZaloLinked && totalBalance > 0 && (
              <span className="text-[11px] font-semibold text-white/80">
                Khả dụng: {formatVnd(totalBalance)}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-white/70">
            {!loyalty.isZaloLinked
              ? "Liên kết Zalo 1 chạm để tích điểm và dùng điểm trừ thẳng vào đơn hàng."
              : totalBalance === 0
                ? "Bấm điểm danh (+2.000đ/ngày) hoặc đặt đơn để có điểm đổi giảm giá ngay."
                : hasItemsInCart
                  ? "Bật nút Dùng điểm tại màn Thanh toán để trừ thẳng vào đơn hiện tại."
                  : "Chọn sản phẩm có tổng đơn từ 1.000.000đ để dùng điểm trừ tối đa 100.000đ."}
          </p>

          <div className="mt-2.5 flex gap-2">
            {!loyalty.isZaloLinked ? (
              <button
                type="button"
                onClick={openZaloSheet}
                className="vip-btn-gold inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold active:opacity-90"
              >
                Liên kết Zalo để đổi điểm
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : hasItemsInCart ? (
              <Link
                to="/dat-hang"
                className="vip-btn-gold inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold active:opacity-90"
              >
                Dùng điểm ngay ({summary.totalItems} món trong giỏ)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                to="/danh-muc"
                className="vip-btn-gold inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold active:opacity-90"
              >
                Chọn sản phẩm để đổi điểm
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {!loyalty.isZaloLinked ? (
        <section className="rounded-2xl border border-line bg-card p-4 text-center">
          <p className="text-xs font-semibold text-ink">
            Liên kết Zalo 1 chạm để lưu ví điểm &amp; xem lịch sử cộng/trừ
          </p>
          <button
            type="button"
            onClick={openZaloSheet}
            className="mt-2.5 w-full rounded-xl bg-[#0068ff] py-2.5 text-xs font-bold text-white active:opacity-90"
          >
            Đăng nhập bằng Zalo (1 chạm)
          </button>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-ink">Lịch sử điểm</h2>
            {checkinStatus === "ready" ? (
              <button
                type="button"
                onClick={triggerCheckin}
                className="rounded-lg bg-ink px-2.5 py-1 text-[11.5px] font-bold text-white active:opacity-85"
              >
                +2.000đ hôm nay
              </button>
            ) : checkinStatus === "done" ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-good">
                <Check className="h-3.5 w-3.5" />
                Đã điểm danh
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-muted">
                Chạm trần 50.000đ
              </span>
            )}
          </div>

          {loyalty.ledger.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              Chưa có giao dịch điểm nào. Bấm điểm danh mỗi ngày hoặc đặt đơn để
              bắt đầu tích điểm nhé.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line text-xs">
              {loyalty.ledger.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <strong className="block text-ink">{item.title}</strong>
                    <span className="text-[11px] text-muted">{item.date}</span>
                  </div>
                  <strong
                    className={`tabular-nums ${
                      item.amount >= 0 ? "text-good" : "text-brand-ink"
                    }`}
                  >
                    {item.amount >= 0 ? "+" : ""}
                    {formatVnd(item.amount)}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
