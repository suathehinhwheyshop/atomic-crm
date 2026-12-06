import { describe, expect, it } from "vitest";

import { readSource } from "./urlParams";

describe("readSource", () => {
  it("reads where the customer came from", () => {
    expect(readSource("?src=oa_menu")).toBe("oa_menu");
  });

  it.each([
    ["no source is given", "?utm=zalo"],
    ["the source carries markup", "?src=%3Cscript%3Ealert(1)%3C/script%3E"],
    ["the source is unreasonably long", `?src=${"a".repeat(41)}`],
  ])("ignores the link when %s", (_name, search) => {
    expect(readSource(search)).toBeNull();
  });
});
