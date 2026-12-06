import { afterEach, describe, expect, it, vi } from "vitest";

import { copyText } from "./clipboard";

const refuseClipboardApi = (): void => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new DOMException("Write permission denied.", "NotAllowedError"),
  );
};

describe("copyText", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    // Drops the stand-in a test may have put over the real clipboard.
    Reflect.deleteProperty(navigator, "clipboard");
  });

  it("reports success when the browser accepts the copy", async () => {
    // Arrange
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();

    // Act
    const hasCopied = await copyText("WS TEST 0001");

    // Assert
    expect(hasCopied).toBe(true);
  });

  it("falls back to copying a selection when the clipboard API is refused", async () => {
    // Arrange
    refuseClipboardApi();
    let selectedText: string | undefined;
    vi.spyOn(document, "execCommand").mockImplementation(() => {
      const field = document.activeElement;
      selectedText =
        field instanceof HTMLTextAreaElement ? field.value : undefined;
      return true;
    });

    // Act
    const hasCopied = await copyText("WS TEST 0001");

    // Assert
    expect(hasCopied).toBe(true);
    expect(selectedText).toBe("WS TEST 0001");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("copies through a selection in a browser without the clipboard API", async () => {
    // Arrange
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
    vi.spyOn(document, "execCommand").mockReturnValue(true);

    // Act
    const hasCopied = await copyText("WS TEST 0001");

    // Assert
    expect(hasCopied).toBe(true);
  });

  it("reports failure when the browser refuses both ways of copying", async () => {
    // Arrange
    refuseClipboardApi();
    vi.spyOn(document, "execCommand").mockReturnValue(false);

    // Act
    const hasCopied = await copyText("WS TEST 0001");

    // Assert
    expect(hasCopied).toBe(false);
    expect(document.querySelector("textarea")).toBeNull();
  });
});
