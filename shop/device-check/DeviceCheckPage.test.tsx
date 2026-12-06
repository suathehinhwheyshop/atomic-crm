import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";

import { DeviceCheckPage, type CheckStorage } from "./DeviceCheckPage";
import type { Diagnostics } from "./diagnostics";
import { memoryStore, refusingStore } from "./memoryStore";
import type { PageTimings } from "./timings";

const IN_ZALO_ON_IPHONE: Diagnostics = {
  openedAt: new Date("2026-12-06T07:02:00.000Z"),
  navigationType: "navigate",
  userAgent: "Mozilla/5.0 (iPhone) Zalo iOS/999",
  environment: { isZalo: true, platform: "ios" },
  localVisits: { count: 1, previousAt: null },
  cookieVisits: { count: 1, previousAt: null },
  source: "oa_menu",
  url: "https://shop.example/?src=oa_menu",
  screen: "390 × 844 @3x",
  canShareFiles: false,
};

const FAST: PageTimings = {
  firstByte: 120,
  rendered: 410,
  firstPaint: 600,
  largestPaint: 640,
};

const SLOW: PageTimings = {
  firstByte: 900,
  rendered: 3900,
  firstPaint: 4000,
  largestPaint: 4100,
};

// Stands in for the phone's storage; pass the same one to open the page again.
const emptyStorage = (): CheckStorage => ({
  results: memoryStore(),
  firstOpen: memoryStore(),
});

interface PageOptions {
  diagnostics?: Partial<Diagnostics>;
  timings?: PageTimings;
  oaId?: string | null;
  canCopy?: boolean;
  storage?: CheckStorage;
}

const renderPage = async ({
  diagnostics,
  timings = FAST,
  oaId = null,
  canCopy = true,
  storage = emptyStorage(),
}: PageOptions = {}) => {
  // Stands in for the device clipboard: what the page tried to copy.
  const clipboard: string[] = [];
  const screen = await render(
    <DeviceCheckPage
      diagnostics={{ ...IN_ZALO_ON_IPHONE, ...diagnostics }}
      timings={timings}
      oaId={oaId}
      pageUrl="https://shop.example/"
      copyText={async (text) => {
        clipboard.push(text);
        return canCopy;
      }}
      storage={storage}
    />,
  );
  return { screen, clipboard };
};

type Screen = Awaited<ReturnType<typeof renderPage>>["screen"];

const check = (screen: Screen, title: string) =>
  screen.getByRole("listitem", { name: title });

const verdict = (screen: Screen, question: string, answer: "Được" | "Không") =>
  screen
    .getByRole("group", { name: question })
    .getByRole("button", { name: answer });

const result = (screen: Screen) =>
  screen.getByRole("region", { name: "Kết quả" });

describe("DeviceCheckPage", () => {
  it("confirms the page is open inside Zalo on an iPhone", async () => {
    // Act
    const { screen } = await renderPage();

    // Assert
    const zalo = check(screen, "Mở trong Zalo");
    await expect
      .element(zalo.getByText("Đang mở trong Zalo trên iPhone."))
      .toBeVisible();
    await expect.element(zalo.getByText("Đạt", { exact: true })).toBeVisible();
  });

  it("lets the tester carry on when it does not recognise Zalo", async () => {
    // Act
    const { screen } = await renderPage({
      diagnostics: { environment: { isZalo: false, platform: "android" } },
    });

    // Assert
    const zalo = check(screen, "Mở trong Zalo");
    await expect
      .element(zalo.getByText(/Nếu đang mở trong Zalo thì cứ làm tiếp/))
      .toBeVisible();
    await expect.element(zalo.getByText("Chưa thử")).toBeVisible();
  });

  it("shows the load times and fails a page that is slow to show content", async () => {
    // Act
    const { screen } = await renderPage({ timings: SLOW });

    // Assert
    const speed = check(screen, "Tốc độ tải");
    await expect.element(speed.getByText(/^4100/)).toBeVisible();
    await expect
      .element(speed.getByText("Mốc tốt: nội dung chính hiện trong 2500 ms."))
      .toBeVisible();
    await expect.element(speed.getByText("Không đạt")).toBeVisible();
  });

  it("holds a phone that reports only the first paint to the stricter limit", async () => {
    // Act
    const { screen } = await renderPage({
      timings: {
        firstByte: 200,
        rendered: 1700,
        firstPaint: 1900,
        largestPaint: null,
      },
    });

    // Assert
    const speed = check(screen, "Tốc độ tải");
    await expect
      .element(
        speed.getByText("Mốc tốt: nội dung đầu tiên hiện trong 1800 ms."),
      )
      .toBeVisible();
    await expect.element(speed.getByText("Không đạt")).toBeVisible();
  });

  it("keeps judging the first open when the page is opened again and loads faster", async () => {
    // Arrange
    const storage = emptyStorage();
    const firstOpen = await renderPage({ timings: SLOW, storage });
    await expect
      .element(check(firstOpen.screen, "Tốc độ tải").getByText("Không đạt"))
      .toBeVisible();
    await firstOpen.screen.unmount();

    // Act
    const { screen } = await renderPage({ timings: FAST, storage });

    // Assert
    const speed = check(screen, "Tốc độ tải");
    await expect.element(speed.getByText(/^4100/)).toBeVisible();
    await expect.element(speed.getByText("Không đạt")).toBeVisible();
    await expect
      .element(speed.getByText(/Đây là số của lần mở đầu tiên/))
      .toBeVisible();
    await expect
      .element(
        result(screen).getByText(
          /this load: firstByte 120 ms, rendered 410 ms, firstPaint 600 ms, largestPaint 640 ms/,
        ),
      )
      .toBeVisible();
  });

  it("asks to reopen the page on the first visit", async () => {
    // Act
    const { screen } = await renderPage();

    // Assert
    const memory = check(screen, "Nhớ giữa các lần mở");
    await expect.element(memory.getByText(/Lần mở đầu tiên/)).toBeVisible();
    await expect.element(memory.getByText("Chưa thử")).toBeVisible();
  });

  it("passes the memory check once the browser remembered an earlier open", async () => {
    // Act
    const { screen } = await renderPage({
      diagnostics: {
        localVisits: { count: 3, previousAt: "2026-12-06T02:00:00.000Z" },
      },
    });

    // Assert
    const memory = check(screen, "Nhớ giữa các lần mở");
    await expect
      .element(memory.getByText("Lần mở thứ 3. Lần trước: 09:00 06/12."))
      .toBeVisible();
    await expect
      .element(memory.getByText("Đạt", { exact: true }))
      .toBeVisible();
  });

  it("fails the memory check in a browser that cannot keep data", async () => {
    // Act
    const { screen } = await renderPage({
      diagnostics: { localVisits: null, cookieVisits: null },
    });

    // Assert
    const memory = check(screen, "Nhớ giữa các lần mở");
    await expect
      .element(memory.getByText(/không lưu được dữ liệu/))
      .toBeVisible();
    await expect.element(memory.getByText("Không đạt")).toBeVisible();
  });

  it("fails the memory check when only the cookie remembers the earlier opens", async () => {
    // Act
    const { screen } = await renderPage({
      diagnostics: {
        localVisits: { count: 1, previousAt: null },
        cookieVisits: { count: 3, previousAt: "2026-12-06T02:00:00.000Z" },
      },
    });

    // Assert
    const memory = check(screen, "Nhớ giữa các lần mở");
    await expect
      .element(memory.getByText(/đã xoá dữ liệu lưu từ lần mở trước/))
      .toBeVisible();
    await expect.element(memory.getByText("Không đạt")).toBeVisible();
  });

  it("fails the memory check when the tester reopened the page and it is a first open again", async () => {
    // Arrange
    const { screen } = await renderPage();
    const memory = check(screen, "Nhớ giữa các lần mở");

    // Act
    await memory
      .getByRole("button", { name: "Đã mở lại mà vẫn là lần đầu" })
      .click();

    // Assert
    await expect.element(memory.getByText("Không đạt")).toBeVisible();
    await expect
      .element(result(screen).getByText(/3 memory: fail .*still-first/))
      .toBeVisible();
  });

  it("passes the QR check as soon as one way of saving works", async () => {
    // Arrange
    const { screen } = await renderPage();

    // Act
    await verdict(screen, "Nhấn giữ vào ảnh rồi chọn lưu ảnh", "Không").click();
    await verdict(screen, "Bấm nút Tải ảnh", "Được").click();

    // Assert
    const qr = check(screen, "Lưu ảnh QR về máy");
    await expect.element(qr.getByText("Đạt", { exact: true })).toBeVisible();
    await expect
      .element(
        result(screen).getByText(
          /4 qr: pass \(longPress fail, download pass, share unsupported\)/,
        ),
      )
      .toBeVisible();
  });

  it("fails the QR check only after every available way has failed", async () => {
    // Arrange
    const { screen } = await renderPage();
    const qr = check(screen, "Lưu ảnh QR về máy");

    // Act
    await verdict(screen, "Nhấn giữ vào ảnh rồi chọn lưu ảnh", "Không").click();

    // Assert
    await expect.element(qr.getByText("Chưa thử")).toBeVisible();

    // Act
    await verdict(screen, "Bấm nút Tải ảnh", "Không").click();

    // Assert
    await expect.element(qr.getByText("Không đạt")).toBeVisible();
  });

  it("offers the share sheet only on devices that can share files", async () => {
    // Act
    const without = await renderPage();

    // Assert
    await expect
      .element(without.screen.getByText("Máy này không có nút chia sẻ ảnh."))
      .toBeVisible();
    await without.screen.unmount();

    // Act
    const withSharing = await renderPage({
      diagnostics: { canShareFiles: true },
    });

    // Assert
    await expect
      .element(withSharing.screen.getByRole("button", { name: "Chia sẻ ảnh" }))
      .toBeInTheDocument();
  });

  it("keeps recorded outcomes when the page is opened again", async () => {
    // Arrange
    const storage = emptyStorage();
    const first = await renderPage({ storage });
    await verdict(first.screen, "Bấm nút Tải ảnh", "Được").click();
    await expect
      .element(
        check(first.screen, "Lưu ảnh QR về máy").getByText("Đạt", {
          exact: true,
        }),
      )
      .toBeVisible();
    await first.screen.unmount();

    // Act
    const second = await renderPage({ storage });

    // Assert
    await expect
      .element(verdict(second.screen, "Bấm nút Tải ảnh", "Được"))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(
        check(second.screen, "Lưu ảnh QR về máy").getByText("Đạt", {
          exact: true,
        }),
      )
      .toBeVisible();
  });

  it("still records answers for this visit in a browser that refuses storage", async () => {
    // Arrange
    const { screen } = await renderPage({
      storage: { results: refusingStore(), firstOpen: refusingStore() },
    });

    // Act
    await verdict(screen, "Bấm nút Tải ảnh", "Được").click();

    // Assert
    await expect
      .element(
        check(screen, "Lưu ảnh QR về máy").getByText("Đạt", { exact: true }),
      )
      .toBeVisible();
    await expect.element(result(screen).getByText(/4 qr: pass/)).toBeVisible();
  });

  it("passes the copy check when the browser allowed the copy", async () => {
    // Arrange
    const { screen, clipboard } = await renderPage({ canCopy: true });
    const copy = check(screen, "Sao chép nội dung chuyển khoản");

    // Act
    await copy.getByRole("button", { name: "Sao chép", exact: true }).click();

    // Assert
    await expect.element(copy.getByText("Đã sao chép.")).toBeVisible();
    await expect.element(copy.getByText("Đạt", { exact: true })).toBeVisible();
    expect(clipboard).toEqual(["WS TEST 0001"]);
  });

  it("fails the copy check when the browser refused the copy", async () => {
    // Arrange
    const { screen } = await renderPage({ canCopy: false });
    const copy = check(screen, "Sao chép nội dung chuyển khoản");

    // Act
    await copy.getByRole("button", { name: "Sao chép", exact: true }).click();

    // Assert
    await expect
      .element(copy.getByText("Trình duyệt không cho sao chép."))
      .toBeVisible();
    await expect.element(copy.getByText("Không đạt")).toBeVisible();
  });

  it("explains that the chat check needs an OA id while none is known", async () => {
    // Act
    const { screen } = await renderPage({ oaId: null });

    // Assert
    await expect
      .element(screen.getByText("Chưa có mã OA nên chưa thử được mục này."))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "Mở chat WheyShop trên Zalo" }))
      .not.toBeInTheDocument();
  });

  it("links back to the OA chat and records whether it worked", async () => {
    // Arrange
    const { screen } = await renderPage({ oaId: "1234567890" });

    // Act
    await verdict(screen, "Quay về chat với shop", "Được").click();

    // Assert
    await expect
      .element(screen.getByRole("link", { name: "Mở chat WheyShop trên Zalo" }))
      .toHaveAttribute("href", "https://zalo.me/1234567890");
    await expect
      .element(
        check(screen, "Quay về chat với shop").getByText("Đạt", {
          exact: true,
        }),
      )
      .toBeVisible();
  });

  it("copies the clean page link for the link-preview check", async () => {
    // Arrange
    const { screen, clipboard } = await renderPage();

    // Act
    await screen.getByRole("button", { name: "Sao chép link" }).click();

    // Assert
    await expect.element(screen.getByText("Đã sao chép link.")).toBeVisible();
    expect(clipboard).toEqual(["https://shop.example/"]);
  });

  it("copies the whole result so the tester can send it back", async () => {
    // Arrange
    const { screen, clipboard } = await renderPage({
      diagnostics: {
        localVisits: { count: 3, previousAt: "2026-12-06T02:00:00.000Z" },
      },
    });

    // Act
    await screen.getByRole("button", { name: "Sao chép kết quả" }).click();

    // Assert
    await expect
      .element(screen.getByRole("button", { name: "Đã sao chép kết quả" }))
      .toBeVisible();
    const [report] = clipboard;
    expect(report).toContain("1 zalo: pass (platform ios)");
    expect(report).toContain(
      "3 memory: pass (localStorage 3 (previous 2026-12-06T02:00:00.000Z), cookie 1, afterReopen not-reported)",
    );
    expect(report).toContain("url: https://shop.example/?src=oa_menu");
  });

  it("offers to copy the result again once an answer has changed it", async () => {
    // Arrange
    const { screen } = await renderPage();
    await screen.getByRole("button", { name: "Sao chép kết quả" }).click();
    await expect
      .element(screen.getByRole("button", { name: "Đã sao chép kết quả" }))
      .toBeVisible();

    // Act
    await verdict(screen, "Ảnh xem trước khi dán link", "Không").click();

    // Assert
    await expect
      .element(
        screen.getByRole("button", { name: "Sao chép kết quả", exact: true }),
      )
      .toBeVisible();
  });

  it("tells the tester to copy by hand when the result cannot be copied", async () => {
    // Arrange
    const { screen } = await renderPage({ canCopy: false });

    // Act
    await screen.getByRole("button", { name: "Sao chép kết quả" }).click();

    // Assert
    await expect
      .element(
        screen.getByRole("button", {
          name: "Không sao chép được, hãy chép tay ô Kết quả",
        }),
      )
      .toBeVisible();
  });
});
