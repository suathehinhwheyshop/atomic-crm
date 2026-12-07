import type { ReactNode } from "react";

import type { CheckStatus } from "./checkStatus";
import { messages } from "./messages";
import type { Outcome } from "./results";

const CHIP_STYLE: Record<CheckStatus, string> = {
  pass: "bg-good-weak text-good",
  fail: "bg-brand-weak text-brand-ink",
  todo: "bg-paper text-muted",
  measuring: "bg-paper text-muted",
};

interface CheckRowProps {
  number: number;
  title: string;
  status: CheckStatus;
  children: ReactNode;
}

/** One numbered line of the check list: title, status chip, details. */
export function CheckRow({ number, title, status, children }: CheckRowProps) {
  return (
    <li
      aria-label={title}
      className="rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-line)]"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-weak text-sm leading-none font-bold text-brand-ink tabular-nums">
          {number}
        </span>
        <h2 className="flex-1 pt-1 text-base leading-tight font-bold">
          {title}
        </h2>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1.5 text-xs leading-none font-bold ${CHIP_STYLE[status]}`}
        >
          {messages.status[status]}
        </span>
      </div>
      <div className="mt-2 space-y-3 pl-10 text-sm leading-snug">
        {children}
      </div>
    </li>
  );
}

const OUTCOMES: readonly Outcome[] = ["pass", "fail"];

interface VerdictButtonsProps {
  /** What is being judged, read out by screen readers. */
  label: string;
  value: Outcome | undefined;
  onChange: (outcome: Outcome) => void;
}

/** "Worked / did not work" pair for checks only the tester can judge. */
export function VerdictButtons({
  label,
  value,
  onChange,
}: VerdictButtonsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {OUTCOMES.map((outcome) => (
        <button
          key={outcome}
          type="button"
          aria-pressed={value === outcome}
          onClick={() => onChange(outcome)}
          className={`h-11 min-w-20 rounded-full px-4 text-sm font-bold shadow-[inset_0_0_0_1.5px_var(--color-ink)] ${
            value === outcome ? "bg-ink text-card" : "bg-card text-ink"
          }`}
        >
          {outcome === "pass" ? messages.yes : messages.no}
        </button>
      ))}
    </div>
  );
}

/** Shared look of the page's action buttons and links. */
export const ACTION_STYLE =
  "inline-flex h-11 items-center rounded-full bg-card px-5 text-sm font-bold text-brand-ink shadow-[inset_0_0_0_1.5px_var(--color-brand)] disabled:opacity-40";
