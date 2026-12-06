import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { collectDiagnostics } from "./diagnostics";

const forgetVisits = (): void => {
  window.localStorage.clear();
  document.cookie = "ws_check_visits=; max-age=0; path=/";
};

// Stands in for the browser saying how the current page load started.
const loadStartsAs = (type: NavigationTimingType | null): void => {
  vi.spyOn(performance, "getEntriesByType").mockReturnValue(
    type === null ? [] : [{ type } as PerformanceNavigationTiming],
  );
};

describe("collectDiagnostics", () => {
  const originalUrl = window.location.href;

  beforeEach(forgetVisits);

  afterEach(() => {
    vi.restoreAllMocks();
    forgetVisits();
    window.history.replaceState(null, "", originalUrl);
  });

  it("counts every new open of the page, in local storage and in a cookie", () => {
    // Arrange
    loadStartsAs("navigate");

    // Act
    const first = collectDiagnostics();
    const second = collectDiagnostics();

    // Assert
    expect(first.localVisits).toEqual({ count: 1, previousAt: null });
    expect(first.cookieVisits).toEqual({ count: 1, previousAt: null });
    expect(second.localVisits).toEqual({
      count: 2,
      previousAt: first.openedAt.toISOString(),
    });
    expect(second.cookieVisits?.count).toBe(2);
  });

  it.each(["reload", "back_forward"] as const)(
    "does not count a %s load as a new open",
    (type) => {
      // Arrange
      loadStartsAs("navigate");
      collectDiagnostics();
      loadStartsAs(type);

      // Act
      const diagnostics = collectDiagnostics();

      // Assert
      expect(diagnostics.navigationType).toBe(type);
      expect(diagnostics.localVisits).toEqual({ count: 1, previousAt: null });
      expect(diagnostics.cookieVisits).toEqual({ count: 1, previousAt: null });
    },
  );

  it("counts every load in a browser that does not say how it started", () => {
    // Arrange
    loadStartsAs(null);

    // Act
    collectDiagnostics();
    const diagnostics = collectDiagnostics();

    // Assert
    expect(diagnostics.navigationType).toBeNull();
    expect(diagnostics.localVisits?.count).toBe(2);
  });

  it("reads where the customer came from and keeps the full address", () => {
    // Arrange
    window.history.replaceState(null, "", "?src=oa_menu&utm_source=zalo");

    // Act
    const diagnostics = collectDiagnostics();

    // Assert
    expect(diagnostics.source).toBe("oa_menu");
    expect(diagnostics.url).toBe(window.location.href);
    expect(diagnostics.url).toContain("?src=oa_menu&utm_source=zalo");
  });
});
