import type { FirstOpenTimings } from "./firstOpen";
import { messages } from "./messages";
import { judgeSpeed } from "./timings";

interface SpeedCheckProps {
  firstOpen: FirstOpenTimings;
}

/** Load figures of the first open, with the limit the verdict was held to. */
export function SpeedCheck({ firstOpen }: SpeedCheckProps) {
  const { timings, isThisLoad } = firstOpen;
  const verdict = judgeSpeed(timings);
  const figures = [
    { label: messages.speed.firstByte, value: timings.firstByte },
    { label: messages.speed.rendered, value: timings.rendered },
    {
      label: messages.speed.painted,
      value: timings.largestPaint ?? timings.firstPaint,
    },
  ];

  return (
    <>
      <dl className="grid grid-cols-3 gap-2 border-y-2 border-ink py-2">
        {figures.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="mt-1 text-[11px] leading-tight font-semibold tracking-wide text-muted uppercase">
              {label}
            </dt>
            <dd className="text-2xl leading-none font-black tabular-nums">
              {value ?? "–"}
              <span className="ml-0.5 text-xs font-bold">
                {messages.speed.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      {verdict !== null && (
        <p className="text-muted">
          {messages.speed.target[verdict.metric](verdict.limit)}
        </p>
      )}
      {!isThisLoad && (
        <p className="text-muted">{messages.speed.firstOpenNote}</p>
      )}
    </>
  );
}
