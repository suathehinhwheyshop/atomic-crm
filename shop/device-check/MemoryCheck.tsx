import type { ReactNode } from "react";

import { ACTION_STYLE } from "./CheckRow";
import { messages } from "./messages";
import {
  formatVisitTime,
  hasForgottenVisits,
  type VisitRecord,
} from "./visits";

interface MemoryCheckProps {
  /** null when the browser cannot keep data in that store. */
  localVisits: VisitRecord | null;
  cookieVisits: VisitRecord | null;
  /** The tester already said the page forgot an earlier open. */
  hasReportedForgotten: boolean;
  onReportForgotten: () => void;
}

/**
 * Whether the browser kept the visit counter since the previous open. A
 * browser that wipes everything looks like a first open every time, so only
 * the tester can tell that case apart.
 */
export function MemoryCheck({
  localVisits,
  cookieVisits,
  hasReportedForgotten,
  onReportForgotten,
}: MemoryCheckProps) {
  const describeLocalVisits = (): ReactNode => {
    if (localVisits === null) return <p>{messages.memory.blocked}</p>;
    if (localVisits.count >= 2) {
      const previous =
        localVisits.previousAt === null
          ? null
          : formatVisitTime(localVisits.previousAt);
      return <p>{messages.memory.again(localVisits.count, previous)}</p>;
    }
    if (hasForgottenVisits(localVisits, cookieVisits)) {
      return <p>{messages.memory.forgotten}</p>;
    }
    return (
      <>
        <p>{messages.memory.first}</p>
        <button
          type="button"
          aria-pressed={hasReportedForgotten}
          onClick={onReportForgotten}
          className={`${ACTION_STYLE} aria-pressed:bg-brand aria-pressed:text-ink`}
        >
          {messages.memory.stillFirst}
        </button>
      </>
    );
  };

  return (
    <>
      {describeLocalVisits()}
      <p className="text-muted">
        {cookieVisits === null
          ? messages.memory.cookieBlocked
          : messages.memory.cookie(cookieVisits.count)}
      </p>
    </>
  );
}
