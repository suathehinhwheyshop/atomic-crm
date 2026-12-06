import { describe, expect, it } from "vitest";

import { memoryStore, refusingStore } from "./memoryStore";
import type { KeyValueStore } from "./stores";
import { formatVisitTime, hasForgottenVisits, recordVisit } from "./visits";

const MORNING = new Date("2026-12-06T02:00:00.000Z");
const NOON = new Date("2026-12-06T05:00:00.000Z");
const AFTERNOON = new Date("2026-12-06T07:02:00.000Z");

describe("recordVisit", () => {
  it("counts the first open as 1 with no previous time", () => {
    // Arrange
    const store = memoryStore();

    // Act
    const visit = recordVisit(store, MORNING, true);

    // Assert
    expect(visit).toEqual({ count: 1, previousAt: null });
  });

  it("counts up and returns when the page was opened before", () => {
    // Arrange
    const store = memoryStore();
    recordVisit(store, MORNING, true);

    // Act
    const visit = recordVisit(store, AFTERNOON, true);

    // Assert
    expect(visit).toEqual({ count: 2, previousAt: MORNING.toISOString() });
  });

  it("does not count a reload of an open that was already counted", () => {
    // Arrange
    const store = memoryStore();
    recordVisit(store, MORNING, true);
    recordVisit(store, NOON, true);

    // Act
    const reload = recordVisit(store, AFTERNOON, false);
    const nextOpen = recordVisit(store, AFTERNOON, true);

    // Assert
    expect(reload).toEqual({ count: 2, previousAt: MORNING.toISOString() });
    expect(nextOpen).toEqual({ count: 3, previousAt: NOON.toISOString() });
  });

  it("counts a reload when no open was counted before it", () => {
    // Arrange
    const store = memoryStore();

    // Act
    const visit = recordVisit(store, MORNING, false);

    // Assert
    expect(visit).toEqual({ count: 1, previousAt: null });
  });

  it("reports the store as unusable when writes are silently dropped", () => {
    // Arrange
    const store: KeyValueStore = { read: () => null, write: () => {} };

    // Act
    const visit = recordVisit(store, MORNING, true);

    // Assert
    expect(visit).toBeNull();
  });

  it("reports the store as unusable when the storage API throws", () => {
    // Act
    const visit = recordVisit(refusingStore(), MORNING, true);

    // Assert
    expect(visit).toBeNull();
  });

  it.each([
    ["text that is not JSON", "not json"],
    ["JSON of another shape", JSON.stringify({ count: "many" })],
    [
      "a time that is not a date",
      JSON.stringify({ count: 4, lastAt: "x", previousAt: null }),
    ],
  ])("starts counting again when the saved value is %s", (_name, saved) => {
    // Arrange
    const store = memoryStore(saved);

    // Act
    const visit = recordVisit(store, MORNING, true);

    // Assert
    expect(visit).toEqual({ count: 1, previousAt: null });
  });
});

describe("hasForgottenVisits", () => {
  const FIRST_OPEN = { count: 1, previousAt: null };

  it("sees that local storage was wiped when the cookie counted more opens", () => {
    const cookie = { count: 3, previousAt: MORNING.toISOString() };

    expect(hasForgottenVisits(FIRST_OPEN, cookie)).toBe(true);
  });

  it.each([
    ["the cookie also counts a first open", FIRST_OPEN],
    ["the browser keeps no cookie", null],
  ])("cannot tell on a first open when %s", (_name, cookie) => {
    expect(hasForgottenVisits(FIRST_OPEN, cookie)).toBe(false);
  });
});

describe("formatVisitTime", () => {
  it("shows the time and date in Vietnam time", () => {
    expect(formatVisitTime("2026-12-06T07:02:00.000Z")).toBe("14:02 06/12");
  });

  it("moves to the next day when Vietnam is already past midnight", () => {
    expect(formatVisitTime("2026-01-09T18:45:00.000Z")).toBe("01:45 10/01");
  });
});
