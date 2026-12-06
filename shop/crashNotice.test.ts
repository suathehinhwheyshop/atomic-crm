import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import { showCrash } from "./crashNotice";

describe("showCrash", () => {
  afterEach(() => {
    document
      .querySelectorAll("[role=alert]")
      .forEach((notice) => notice.remove());
  });

  it("shows what broke and in which browser instead of a blank page", async () => {
    // Act
    showCrash(new TypeError("PerformanceNavigationTiming is not defined"));

    // Assert
    const notice = page.getByRole("alert");
    await expect.element(notice).toMatchTextContent("Trang gặp lỗi");
    await expect
      .element(notice)
      .toMatchTextContent(
        "TypeError: PerformanceNavigationTiming is not defined",
      );
    await expect.element(notice).toMatchTextContent(navigator.userAgent);
  });
});
