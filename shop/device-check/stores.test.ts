import { afterEach, describe, expect, it } from "vitest";

import { memoryStore, refusingStore } from "./memoryStore";
import { cookieStore, mirroredStore } from "./stores";

const COOKIE_NAME = "ws_test_store";

describe("cookieStore", () => {
  afterEach(() => {
    document.cookie = `${COOKIE_NAME}=; max-age=0; path=/`;
  });

  it("has no value before anything was written", () => {
    expect(cookieStore(COOKIE_NAME).read()).toBeNull();
  });

  it("keeps a value made of characters a cookie cannot hold as they are", () => {
    // Arrange
    const store = cookieStore(COOKIE_NAME);
    const value = JSON.stringify({ note: "Đạt; 100%, ok" });

    // Act
    store.write(value);

    // Assert
    expect(store.read()).toBe(value);
  });

  it("treats a cookie it cannot decode as no value", () => {
    // Arrange
    document.cookie = `${COOKIE_NAME}=%E0%A4%A; path=/`;

    // Act
    const value = cookieStore(COOKIE_NAME).read();

    // Assert
    expect(value).toBeNull();
  });
});

describe("mirroredStore", () => {
  it("still has the value after the browser wiped the first store", () => {
    // Arrange
    const surviving = memoryStore();
    mirroredStore(memoryStore(), surviving).write("saved");
    const afterWipe = mirroredStore(memoryStore(), surviving);

    // Act
    const value = afterWipe.read();

    // Assert
    expect(value).toBe("saved");
  });

  it("keeps the value when one store refuses every access", () => {
    // Arrange
    const store = mirroredStore(refusingStore(), memoryStore());

    // Act
    store.write("saved");

    // Assert
    expect(store.read()).toBe("saved");
  });

  it("has no value when no store holds one", () => {
    expect(mirroredStore(refusingStore(), memoryStore()).read()).toBeNull();
  });
});
