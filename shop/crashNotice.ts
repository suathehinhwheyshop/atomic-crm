import { messages } from "./device-check/messages";

/**
 * Puts the reason on screen when the page breaks, instead of a blank page.
 * The device check runs in in-app browsers nobody has tried yet, so a failure
 * there has to be readable, and sendable, from the phone.
 */
export const showCrash = (error: unknown): void => {
  const notice = document.createElement("pre");
  notice.setAttribute("role", "alert");
  notice.className = "p-4 text-sm wrap-anywhere whitespace-pre-wrap";
  notice.textContent = [
    messages.crash,
    String(error),
    navigator.userAgent,
  ].join("\n\n");
  document.body.append(notice);
};
