import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";

import { ShopRoutes } from "../App";
import { ENABLE_BANK_TRANSFER_QR, ENABLE_VIP_PRICING } from "../config";
import type { Diagnostics } from "../device-check/diagnostics";
import { memoryStore } from "../device-check/memoryStore";
import { LoyaltyProvider } from "./LoyaltyContext";
import { ShopProvider } from "./ShopContext";

const TEST_DIAGNOSTICS: Diagnostics = {
  openedAt: new Date("2026-12-07T08:30:00.000Z"),
  navigationType: "navigate",
  userAgent: "Mozilla/5.0 (iPhone) Zalo iOS/261102804",
  environment: { isZalo: true, platform: "ios" },
  localVisits: { count: 1, previousAt: null },
  cookieVisits: { count: 1, previousAt: null },
  source: "zalo",
  url: "https://wheyshop-shop.pages.dev/",
  screen: "430 × 800 @3x",
  canShareFiles: false,
};

const renderStorefront = async (initialPath = "/") => {
  const storage = {
    cart: memoryStore(),
    orders: memoryStore(),
  };
  return render(
    <LoyaltyProvider store={memoryStore()}>
      <ShopProvider storage={storage}>
        <MemoryRouter initialEntries={[initialPath]}>
          <ShopRoutes diagnostics={TEST_DIAGNOSTICS} />
        </MemoryRouter>
      </ShopProvider>
    </LoyaltyProvider>,
  );
};

describe("Phase 1 storefront flow", () => {
  it("completes an end-to-end order from home page through product, cart, and checkout", async () => {
    const screen = await renderStorefront("/");

    // Save the WSGG30 coupon on the home screen.
    await screen.getByRole("button", { name: "Lưu mã" }).click();
    await expect
      .element(screen.getByRole("button", { name: "Đã lưu" }))
      .toBeVisible();

    // Open NutraBio Whey Protein Isolate product detail page.
    await screen
      .getByRole("link", {
        name: "NutraBio Whey Protein Isolate 5Lbs (74 Servings)",
      })
      .first()
      .click();

    await expect
      .element(screen.getByText(/Khoảng 49\.300đ mỗi lần dùng/))
      .toBeVisible();

    // Clicking buy now before selecting flavor prompts the user to choose.
    await screen.getByRole("button", { name: /Mua ngay/ }).click();
    await expect
      .element(
        screen.getByText("Vui lòng chọn hương vị trước khi thêm vào giỏ."),
      )
      .toBeVisible();

    // Select a flavor; single available gift ("Không quà giảm 30.000đ") is auto-selected.
    await screen
      .getByRole("button", { name: /Gourmet Chocolate/i })
      .first()
      .click();
    await screen.getByRole("button", { name: /Mua ngay/ }).click();

    await expect
      .element(screen.getByRole("heading", { name: "Giỏ hàng (1)" }))
      .toBeVisible();
    await expect
      .element(screen.getByText(/Không quà giảm 30\.000đ/))
      .toBeVisible();
    // 3,650,000 - 30,000 (no gift) - 30,000 (WSGG30) = 3,590,000đ
    await expect.element(screen.getByText("3.590.000đ")).toBeVisible();

    // Proceed to one-page checkout and verify inputs are >= 16px (prevents iOS auto-zoom).
    await screen.getByRole("link", { name: "Đặt hàng" }).click();

    const phoneInput = screen.getByLabelText("Số điện thoại");
    await expect.element(phoneInput).toBeVisible();
    const fontSizePx = Number.parseFloat(
      window.getComputedStyle(phoneInput.element()).fontSize,
    );
    expect(fontSizePx).toBeGreaterThanOrEqual(16);

    await phoneInput.fill("0912345678");
    await screen.getByLabelText("Họ tên").fill("Nguyễn Văn An");
    await screen
      .getByLabelText("Địa chỉ nhận hàng")
      .fill("123 Cầu Giấy, Quận Cầu Giấy, Hà Nội");

    if (!ENABLE_BANK_TRANSFER_QR) {
      await expect
        .element(screen.getByText("Chuyển khoản bằng mã QR"))
        .not.toBeInTheDocument();
    }

    await screen.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

    // Lands on order confirmation with order code WS-1024.
    await expect
      .element(screen.getByRole("heading", { name: "Đã nhận đơn WS-1024" }))
      .toBeVisible();
    if (ENABLE_BANK_TRANSFER_QR) {
      await expect.element(screen.getByText("WS1024")).toBeVisible();
    }
  });

  it("shows preorder badge and CTA on a preorder product", async () => {
    const screen = await renderStorefront(
      "/san-pham/muscletech-nitro-tech-whey-protein-4lbs-1-81kg",
    );

    await expect
      .element(screen.getByRole("button", { name: /Đặt trước/ }))
      .toBeVisible();
  });

  it("hides flavor section for flavorless products and adds to cart cleanly", async () => {
    const screen = await renderStorefront(
      "/san-pham/webber-naturals-magnesium-bisglycinate-200mg-120-vien",
    );

    await expect.element(screen.getByText("Quy cách")).toBeVisible();
    await expect.element(screen.getByText("Hương vị")).not.toBeInTheDocument();
    await expect
      .element(screen.getByText("Nguyên bản"))
      .not.toBeInTheDocument();

    await screen.getByRole("button", { name: /Mua ngay/ }).click();
    await expect
      .element(screen.getByRole("heading", { name: "Giỏ hàng (1)" }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Nguyên bản"))
      .not.toBeInTheDocument();
  });

  it("supports daily check-in via 1-tap Zalo sheet and VIP phone activation", async () => {
    const screen = await renderStorefront("/");

    // Tapping check-in before Zalo link opens the 1-tap Zalo sheet.
    await screen.getByRole("button", { name: "Điểm danh" }).click();
    await expect
      .element(
        screen.getByRole("dialog", { name: "Đăng nhập nhanh bằng Zalo" }),
      )
      .toBeVisible();

    await screen
      .getByRole("button", { name: "Tiếp tục bằng Zalo (1 chạm)" })
      .click();

    // Check-in card collapses into a single green confirmation bar.
    await expect
      .element(screen.getByText(/Đã điểm danh hôm nay \(\+2\.000đ\)/))
      .toBeVisible();

    if (ENABLE_VIP_PRICING) {
      await screen.getByRole("button", { name: /Đặc quyền Giá VIP/ }).click();
      await screen.getByLabelText("Số điện thoại VIP").fill("0912345678");
      await screen
        .getByRole("button", { name: "Kiểm tra & mở Giá VIP" })
        .click();

      await expect
        .element(screen.getByText(/WHEYSHOP VIP · 0912345678/))
        .toBeVisible();
    } else {
      await expect
        .element(screen.getByRole("button", { name: /Đặc quyền Giá VIP/ }))
        .not.toBeInTheDocument();
    }
  });

  it("recalculates price after WSGG30 coupon and hides VIP when disabled", async () => {
    const screen = await renderStorefront(
      "/san-pham/100-whey-gold-standard-5lbs-2-3kg-13-2x",
    );

    // Regular price after WSGG30 (2,950,000 - 30,000 = 2,920,000đ).
    await expect.element(screen.getByText(/2\.920\.000đ/)).toBeVisible();

    if (!ENABLE_VIP_PRICING) {
      await expect
        .element(screen.getByRole("button", { name: /Đặc quyền Giá VIP/ }))
        .not.toBeInTheDocument();
      return;
    }

    // Activate VIP from product page strip.
    await screen.getByRole("button", { name: /Đặc quyền Giá VIP/ }).click();
    await screen.getByLabelText("Số điện thoại VIP").fill("0912345678");
    await screen.getByRole("button", { name: "Kiểm tra & mở Giá VIP" }).click();

    // Real VIP price from gia-vip.csv: 2,850,000đ (saves 100,000đ); after WSGG30 = 2,820,000đ.
    await expect.element(screen.getByText(/2\.820\.000đ/)).toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Đặt trước · 2\.850\.000đ/ }))
      .toBeVisible();

    await screen.getByRole("button", { name: "Cookies & Cream" }).click();
    await screen
      .getByRole("radio", { name: /Hộp đựng Vitamin Wheyshop/ })
      .click();

    await screen
      .getByRole("button", { name: /Đặt trước · 2\.850\.000đ/ })
      .click();
    await expect
      .element(screen.getByText(/Giá VIP đang áp dụng/))
      .toBeVisible();
    await expect.element(screen.getByText(/-100\.000đ/)).toBeVisible();

    // Switching from WSGG30 to VIP100 enforces single voucher and displays notice.
    await screen.getByRole("button", { name: /WSGG30/ }).click();
    await screen.getByRole("button", { name: "Dùng VIP100" }).click();
    await expect
      .element(screen.getByText("Mỗi đơn chỉ dùng 1 mã"))
      .toBeVisible();
  });

  it("opens /danh-muc as a category selector with 4 featured spotlight groups", async () => {
    const screen = await renderStorefront("/danh-muc");

    await expect
      .element(screen.getByRole("heading", { name: "Danh mục nổi bật" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Flash Sale/ }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Hàng thanh lý/ }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Hàng mới về/ }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Hàng sắp về/ }))
      .toBeVisible();

    await screen.getByRole("button", { name: /Flash Sale/ }).click();
    await expect
      .element(screen.getByRole("button", { name: "Đổi danh mục" }))
      .toBeVisible();
  });

  it("hides combo listings, shows Voucher giảm giá with Flash Sale timer, and renames Tư vấn tab", async () => {
    const screen = await renderStorefront("/uu-dai");

    await expect
      .element(screen.getByRole("heading", { name: "Voucher giảm giá" }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Miễn phí giao hàng toàn quốc"))
      .toBeVisible();
    await expect.element(screen.getByText("Tư vấn")).toBeVisible();
    await expect.element(screen.getByText("Combo")).not.toBeInTheDocument();
  });

  it("hides VIP membership tier controls on wallet when VIP is disabled", async () => {
    const screen = await renderStorefront("/don-hang");

    if (ENABLE_VIP_PRICING) {
      await screen.getByRole("button", { name: /HẠNG THÀNH VIÊN/ }).click();
      await expect
        .element(
          screen.getByRole("dialog", { name: "Hạng thẻ và ưu đãi thành viên" }),
        )
        .toBeVisible();
      await expect
        .element(screen.getByText(/Voucher VIP giảm 100\.000đ/))
        .toBeVisible();
    } else {
      await expect
        .element(screen.getByRole("button", { name: /HẠNG THÀNH VIÊN/ }))
        .not.toBeInTheDocument();
    }
  });

  it("keeps the phase 0 device check reachable at /device-check", async () => {
    const screen = await renderStorefront("/device-check");

    await expect
      .element(screen.getByRole("heading", { name: "Kiểm tra trong Zalo" }))
      .toBeVisible();
  });
});
