import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import { judgeSpeed, usePageTimings, type PageTimings } from "./timings";

const NOTHING_YET: PageTimings = {
  firstByte: null,
  rendered: null,
  firstPaint: null,
  largestPaint: null,
};

describe("judgeSpeed", () => {
  it("has no verdict while no figure has arrived", () => {
    expect(judgeSpeed(NOTHING_YET)).toBeNull();
  });

  it.each([
    ["within", 2500, true],
    ["over", 2501, false],
  ])(
    "judges the largest paint as fast when it is %s 2.5 seconds",
    (_name, largestPaint, isFast) => {
      // Act
      const verdict = judgeSpeed({
        firstByte: 200,
        rendered: 900,
        firstPaint: 1000,
        largestPaint,
      });

      // Assert
      expect(verdict).toEqual({
        metric: "largestPaint",
        value: largestPaint,
        limit: 2500,
        isFast,
      });
    },
  );

  it("holds the first paint to 1.8 seconds in a browser without a largest paint", () => {
    // Act
    const verdict = judgeSpeed({
      firstByte: 200,
      rendered: 1700,
      firstPaint: 1900,
      largestPaint: null,
    });

    // Assert
    expect(verdict).toEqual({
      metric: "firstPaint",
      value: 1900,
      limit: 1800,
      isFast: false,
    });
  });

  it("falls back to the app's own mark when the browser reports no paint", () => {
    // Act
    const verdict = judgeSpeed({ ...NOTHING_YET, rendered: 900 });

    // Assert
    expect(verdict).toMatchObject({ metric: "rendered", isFast: true });
  });
});

function TimingsProbe() {
  const timings = usePageTimings();
  return <output aria-label="timings">{JSON.stringify(timings)}</output>;
}

const measuredTimings = async (): Promise<() => unknown> => {
  const screen = await render(<TimingsProbe />);
  return () =>
    JSON.parse(screen.getByLabelText("timings").element().textContent ?? "{}");
};

describe("usePageTimings", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reports how long the current page took to respond and to render", async () => {
    // Act
    const readTimings = await measuredTimings();

    // Assert
    await expect.poll(readTimings).toMatchObject({
      firstByte: expect.any(Number),
      rendered: expect.any(Number),
    });
  });

  it("still measures the render in a browser without navigation timing", async () => {
    // Arrange
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([]);

    // Act
    const readTimings = await measuredTimings();

    // Assert
    await expect.poll(readTimings).toMatchObject({
      firstByte: null,
      rendered: expect.any(Number),
    });
  });
});
