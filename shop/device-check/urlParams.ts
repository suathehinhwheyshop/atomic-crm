import * as z from "zod/mini";

// The value comes from the link the customer opened, so it is untrusted:
// anything outside the expected shape is ignored.
const sourceSchema = z.string().check(z.regex(/^[\w-]{1,40}$/));

/** Where the customer came from, e.g. `?src=oa_menu`. */
export const readSource = (search: string): string | null => {
  const parsed = sourceSchema.safeParse(new URLSearchParams(search).get("src"));
  return parsed.success ? parsed.data : null;
};
