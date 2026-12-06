import type { KeyValueStore } from "./stores";

/** Store that lives in memory, standing in for browser storage in tests. */
export const memoryStore = (initial: string | null = null): KeyValueStore => {
  let value = initial;
  return {
    read: () => value,
    write: (next) => {
      value = next;
    },
  };
};

/** Store of a browser that refuses storage: every access throws. */
export const refusingStore = (): KeyValueStore => {
  const refuse = (): never => {
    throw new DOMException("The operation is insecure.", "SecurityError");
  };
  return { read: refuse, write: refuse };
};
