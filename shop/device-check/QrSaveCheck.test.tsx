import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import { QrSaveCheck } from "./QrSaveCheck";

// Desktop Chromium has no Web Share API, so each test installs the behaviour
// of the share sheet it needs.
const installShare = (share: (data: ShareData) => Promise<void>): void => {
  Object.defineProperty(navigator, "share", {
    configurable: true,
    value: share,
  });
};

const refused = (): DOMException =>
  new DOMException("Not allowed.", "NotAllowedError");

const renderOnSharingDevice = () =>
  render(<QrSaveCheck results={{}} canShareFiles onResult={() => {}} />);

describe("QrSaveCheck share sheet", () => {
  beforeEach(() => {
    vi.spyOn(window, "fetch").mockResolvedValue(
      new Response(new Blob(["png"], { type: "image/png" })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "share");
  });

  it("shares the QR image as a PNG file", async () => {
    // Arrange
    const sharedFiles: File[] = [];
    installShare(async (data) => {
      sharedFiles.push(...(data.files ?? []));
    });
    const screen = await renderOnSharingDevice();

    // Act
    await screen.getByRole("button", { name: "Chia sẻ ảnh" }).click();

    // Assert
    await expect.poll(() => sharedFiles.length).toBe(1);
    expect(sharedFiles[0].name).toBe("wheyshop-qr.png");
    expect(sharedFiles[0].type).toBe("image/png");
  });

  it("says so when the share sheet cannot open", async () => {
    // Arrange
    installShare(() => Promise.reject(refused()));
    const screen = await renderOnSharingDevice();

    // Act
    await screen.getByRole("button", { name: "Chia sẻ ảnh" }).click();

    // Assert
    await expect
      .element(screen.getByText("Không mở được bảng chia sẻ."))
      .toBeVisible();
  });

  it.each([
    ["just closes the share sheet", "AbortError"],
    ["taps again while the share sheet is open", "InvalidStateError"],
  ])(
    "does not report a failure when the tester %s",
    async (_name, errorName) => {
      // Arrange
      let attempts = 0;
      installShare(() => {
        attempts += 1;
        return Promise.reject(new DOMException("Not a failure.", errorName));
      });
      const screen = await renderOnSharingDevice();

      // Act
      await screen.getByRole("button", { name: "Chia sẻ ảnh" }).click();

      // Assert
      await expect.poll(() => attempts).toBe(1);
      await expect
        .element(screen.getByText("Không mở được bảng chia sẻ."))
        .not.toBeInTheDocument();
    },
  );

  it("drops the failure message once sharing works", async () => {
    // Arrange
    let attempts = 0;
    installShare(() => {
      attempts += 1;
      return attempts === 1 ? Promise.reject(refused()) : Promise.resolve();
    });
    const screen = await renderOnSharingDevice();
    const shareButton = screen.getByRole("button", { name: "Chia sẻ ảnh" });
    await shareButton.click();
    await expect
      .element(screen.getByText("Không mở được bảng chia sẻ."))
      .toBeVisible();

    // Act
    await shareButton.click();

    // Assert
    await expect
      .element(screen.getByText("Không mở được bảng chia sẻ."))
      .not.toBeInTheDocument();
  });

  it("reports a QR image that could not be loaded only once the tester taps", async () => {
    // Arrange
    vi.spyOn(window, "fetch").mockRejectedValue(new TypeError("Failed"));
    installShare(() => Promise.resolve());
    const screen = await renderOnSharingDevice();
    const shareButton = screen.getByRole("button", { name: "Chia sẻ ảnh" });
    await expect.element(shareButton).toBeEnabled();
    await expect
      .element(screen.getByText("Không mở được bảng chia sẻ."))
      .not.toBeInTheDocument();

    // Act
    await shareButton.click();

    // Assert
    await expect
      .element(screen.getByText("Không mở được bảng chia sẻ."))
      .toBeVisible();
  });
});
