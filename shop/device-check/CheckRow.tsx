import type { ReactNode } from "react";

import type { CheckStatus } from "./checkStatus";
import { messages } from "./messages";
import type { Outcome } from "./results";

const CHIP_STYLE: Record<CheckStatus, string> = {
  pass: "bg-ink text-paper",
  fail: "bg-brand text-ink",
  todo: "border border-ink",
  measuring: "border border-ink",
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
    <li aria-label={title} className="border-b border-ink py-4">
      <div className="flex items-start gap-3">
        <span className="w-7 shrink-0 text-3xl leading-none font-black tabular-nums">
          {number}
        </span>
        <h2 className="flex-1 pt-0.5 text-base leading-tight font-extrabold">
          {title}
        </h2>
        <span
          className={`shrink-0 px-2 py-1 text-[11px] leading-none font-bold tracking-wider uppercase ${CHIP_STYLE[status]}`}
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
          className={`h-11 min-w-20 border-2 border-ink px-3 text-sm font-bold ${
            value === outcome ? "bg-ink text-paper" : "bg-paper text-ink"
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
  "inline-flex h-11 items-center border-2 border-ink bg-paper px-4 text-sm font-extrabold text-ink disabled:opacity-40";
