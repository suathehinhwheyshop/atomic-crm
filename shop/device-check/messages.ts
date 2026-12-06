import type { CheckStatus } from "./checkStatus";
import type { Platform } from "./environment";
import type { SpeedMetric } from "./timings";

// Everything the tester reads on the device-check page. The page is used by
// WheyShop staff in Vietnam, so the copy is Vietnamese; keep code in English.

const ZALO_PLATFORM: Record<Platform, string> = {
  ios: "Đang mở trong Zalo trên iPhone.",
  android: "Đang mở trong Zalo trên Android.",
  other: "Đang mở trong Zalo.",
};

const STATUS: Record<CheckStatus, string> = {
  pass: "Đạt",
  fail: "Không đạt",
  todo: "Chưa thử",
  measuring: "Đang đo",
};

// What the speed verdict was measured on, with the limit it was held to.
const SPEED_TARGET: Record<SpeedMetric, (limitMs: number) => string> = {
  largestPaint: (limitMs) =>
    `Mốc tốt: nội dung chính hiện trong ${limitMs} ms.`,
  firstPaint: (limitMs) =>
    `Mốc tốt: nội dung đầu tiên hiện trong ${limitMs} ms.`,
  rendered: (limitMs) =>
    `Máy này không báo lúc hiện nội dung nên chấm theo lúc dựng xong. Mốc tốt: ${limitMs} ms.`,
};

export const messages = {
  brand: "WheyShop",
  tagline: "Trang thử · chưa mở bán",
  title: "Kiểm tra trong Zalo",
  intro:
    "Mở trang này từ trong Zalo rồi làm lần lượt 7 mục. Xong bấm “Sao chép kết quả” ở cuối trang và gửi lại.",
  crash: "Trang gặp lỗi. Chụp màn hình này rồi gửi lại giúp.",
  status: STATUS,
  yes: "Được",
  no: "Không",
  zalo: {
    title: "Mở trong Zalo",
    inside: ZALO_PLATFORM,
    outside:
      "Chưa nhận ra Zalo. Nếu đang mở trong Zalo thì cứ làm tiếp rồi gửi kết quả. Nếu chưa, dán link trang này vào một cuộc chat Zalo rồi bấm vào link.",
  },
  speed: {
    title: "Tốc độ tải",
    firstByte: "Phản hồi đầu",
    rendered: "Dựng xong",
    painted: "Hiện nội dung",
    unit: "ms",
    target: SPEED_TARGET,
    firstOpenNote:
      "Đây là số của lần mở đầu tiên, lúc máy chưa lưu sẵn trang. Số của lần mở này nằm trong ô Kết quả.",
  },
  memory: {
    title: "Nhớ giữa các lần mở",
    blocked:
      "Trình duyệt này không lưu được dữ liệu. Giỏ hàng sẽ mất khi đóng trang.",
    first:
      "Lần mở đầu tiên. Tắt hẳn Zalo, mở lại rồi bấm vào link này lần nữa: số lần phải lên 2.",
    stillFirst: "Đã mở lại mà vẫn là lần đầu",
    forgotten:
      "Trình duyệt đã xoá dữ liệu lưu từ lần mở trước. Giỏ hàng sẽ mất khi khách đóng trang.",
    again: (count: number, previous: string | null): string =>
      previous === null
        ? `Lần mở thứ ${count}.`
        : `Lần mở thứ ${count}. Lần trước: ${previous}.`,
    cookie: (count: number): string => `Cookie: lần thứ ${count}.`,
    cookieBlocked: "Cookie: không lưu được.",
  },
  qr: {
    title: "Lưu ảnh QR về máy",
    imageAlt: "Mã QR thử",
    note: "Mã thử, không phải mã thanh toán. Thử cả ba cách; chấm Được khi ảnh đã nằm trong thư viện ảnh của máy.",
    longPress: "Nhấn giữ vào ảnh rồi chọn lưu ảnh",
    download: "Bấm nút Tải ảnh",
    downloadButton: "Tải ảnh",
    share: "Bấm nút Chia sẻ ảnh rồi chọn lưu ảnh",
    shareButton: "Chia sẻ ảnh",
    shareUnsupported: "Máy này không có nút chia sẻ ảnh.",
    shareFailed: "Không mở được bảng chia sẻ.",
  },
  copy: {
    title: "Sao chép nội dung chuyển khoản",
    sampleLabel: "Nội dung mẫu",
    button: "Sao chép",
    done: "Đã sao chép.",
    failed: "Trình duyệt không cho sao chép.",
  },
  oaChat: {
    title: "Quay về chat với shop",
    hint: "Bấm nút. Nếu Zalo mở đúng khung chat với shop thì quay lại trang này và chấm Được.",
    link: "Mở chat WheyShop trên Zalo",
    missing: "Chưa có mã OA nên chưa thử được mục này.",
  },
  preview: {
    title: "Ảnh xem trước khi dán link",
    hint: "Sao chép link rồi dán vào một cuộc chat Zalo bất kỳ. Hiện ảnh và tên WheyShop là được.",
    button: "Sao chép link",
    done: "Đã sao chép link.",
    failed: "Không sao chép được link.",
  },
  info: {
    source: "Nguồn vào",
    noSource: "không có",
    screen: "Màn hình",
    browser: "Trình duyệt",
  },
  report: {
    title: "Kết quả",
    hint: "Nếu nút sao chép không chạy: nhấn giữ vào ô này, chọn tất cả rồi sao chép.",
    button: "Sao chép kết quả",
    done: "Đã sao chép kết quả",
    failed: "Không sao chép được, hãy chép tay ô Kết quả",
  },
} as const;
