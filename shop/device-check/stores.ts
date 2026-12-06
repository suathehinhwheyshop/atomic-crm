/** A place in the browser that keeps one string between page loads. */
export interface KeyValueStore {
  read: () => string | null;
  write: (value: string) => void;
}

export const localStorageStore = (key: string): KeyValueStore => ({
  read: () => window.localStorage.getItem(key),
  write: (value) => window.localStorage.setItem(key, value),
});

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export const cookieStore = (name: string): KeyValueStore => ({
  read: () => {
    const entry = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${name}=`));
    if (entry === undefined) return null;
    try {
      return decodeURIComponent(entry.slice(name.length + 1));
    } catch {
      // Not a value this page wrote (broken escape): same as no value.
      return null;
    }
  },
  write: (value) => {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${ONE_YEAR_IN_SECONDS}; path=/; SameSite=Lax${secure}`;
  },
});

/**
 * Keeps one value in several stores: reads the first store that still has it
 * and writes to all of them. The device check runs in in-app browsers that
 * may wipe or refuse one store, and its own notes must survive that.
 */
export const mirroredStore = (...stores: KeyValueStore[]): KeyValueStore => ({
  read: () => {
    for (const store of stores) {
      try {
        const value = store.read();
        if (value !== null) return value;
      } catch {
        // This store is unusable: the next one may still hold the value.
      }
    }
    return null;
  },
  write: (value) => {
    for (const store of stores) {
      try {
        store.write(value);
      } catch {
        // This store is unusable: the others still get the value.
      }
    }
  },
});
