import {
  CalendarCheck2,
  Check,
  ChevronRight,
  Crown,
  Wallet,
} from "lucide-react";
import { Link } from "react-router";

import { formatVnd } from "./format";
import { CHECKIN_BUCKET_CAP, CHECKIN_MONTHLY_DAYS_CAP } from "./loyalty";
import { useLoyalty } from "./useLoyalty";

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
      className="mx-3.5 mt-3 rounded-2xl border border-[#ffd8cb] bg-gradient-to-br from-[#fff6f2] to-card p-3.5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-ink">
            <CalendarCheck2 className="h-4 w-4 shrink-0 text-brand" />
            <span>
              {isCapped
                ? "Bình điểm danh đã đầy 50.000đ"
                : "Điểm danh nhận +2.000đ"}
            </span>
          </div>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {isCapped
              ? "Đặt đơn dùng bớt điểm để mở khoá tích +2.000đ/ngày tiếp."
              : "Tích tối đa 50.000đ/tháng · Trừ thẳng vào đơn từ 300k"}
          </p>
        </div>

        <button
          type="button"
          onClick={triggerCheckin}
          disabled={isCapped}
          className="shrink-0 rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-white active:opacity-85 disabled:bg-[#d4d2d9] disabled:text-[#75727b]"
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

  return (
    <button
      type="button"
      onClick={openVipSheet}
      className={`flex w-full items-center justify-between gap-2 rounded-xl border border-[#f3d98b] bg-[#fef7e0] px-3.5 py-2.5 text-left text-xs text-[#6b4700] active:opacity-85 ${
        compact ? "" : "mx-3.5 mt-2.5 w-[calc(100%-1.75rem)]"
      }`}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
        <Crown className="h-4 w-4 shrink-0 text-[#9a6700]" />
        {loyalty.isVip ? (
          <span className="truncate">
            <strong className="text-[#9a6700]">Khách hàng VIP</strong> ·{" "}
            {loyalty.vipPhone} · Đang hiện Giá VIP
          </span>
        ) : (
          <span className="truncate">
            Khách VIP WheyShop?{" "}
            <strong className="text-[#9a6700]">Nhập SĐT mở Giá VIP</strong>
          </span>
        )}
      </span>
      <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#9a6700]">
        {loyalty.isVip ? "Đổi" : "Mở"}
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
    openVipSheet,
    triggerCheckin,
  } = useLoyalty();
  const pct = Math.min(
    100,
    Math.round((loyalty.checkinBucket / CHECKIN_BUCKET_CAP) * 100),
  );

  return (
    <div className="space-y-3">
      <section className="rounded-2xl bg-gradient-to-br from-[#1d1a1b] to-[#342c29] p-4 text-white">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-white/85">
            <Wallet className="h-4 w-4" />
            Ví điểm WheyShop
          </span>
          {loyalty.isVip ? (
            <button
              type="button"
              onClick={openVipSheet}
              className="inline-flex items-center gap-1 rounded-full border border-[#f3d98b] bg-[#fef7e0] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#9a6700]"
            >
              <Crown className="h-3 w-3" />
              KHÁCH VIP
            </button>
          ) : (
            <button
              type="button"
              onClick={openVipSheet}
              className="text-xs font-semibold text-[#ffd8a8] underline"
            >
              Kích hoạt VIP ›
            </button>
          )}
        </div>

        <div className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">
          {loyalty.isZaloLinked ? formatVnd(totalBalance) : "0đ"}
        </div>
        <p className="mt-0.5 text-[11px] text-white/75">
          1 điểm = 1đ · Trừ tối đa 10% (≤ 100k) cho đơn từ 300k
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white/10 px-3 py-2 text-[11px]">
            <span className="text-white/75">Từ đơn hàng (1%)</span>
            <strong className="mt-0.5 block text-sm tabular-nums">
              {loyalty.isZaloLinked ? formatVnd(loyalty.orderPoints) : "0đ"}
            </strong>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 text-[11px]">
            <span className="text-white/75">Bình điểm danh ({pct}%)</span>
            <strong className="mt-0.5 block text-sm tabular-nums">
              {loyalty.isZaloLinked
                ? `${formatVnd(loyalty.checkinBucket)} / 50k`
                : "0đ / 50k"}
            </strong>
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
                className="rounded-lg bg-brand px-2.5 py-1 text-[11.5px] font-bold text-white active:opacity-85"
              >
                +2k hôm nay
              </button>
            ) : checkinStatus === "done" ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-good">
                <Check className="h-3.5 w-3.5" />
                Đã điểm danh
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-muted">
                Chạm trần 50k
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
