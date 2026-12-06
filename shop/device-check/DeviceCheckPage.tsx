import { useState } from "react";

import { zaloOaChatUrl } from "../config";
import { ACTION_STYLE, CheckRow, VerdictButtons } from "./CheckRow";
import { checkStatuses } from "./checkStatus";
import { copyText as copyToClipboard, type CopyText } from "./clipboard";
import type { Diagnostics } from "./diagnostics";
import { useFirstOpenTimings } from "./firstOpen";
import { MemoryCheck } from "./MemoryCheck";
import { messages } from "./messages";
import { QrSaveCheck } from "./QrSaveCheck";
import { buildReport } from "./report";
import { useStoredResults } from "./results";
import { SpeedCheck } from "./SpeedCheck";
import {
  cookieStore,
  localStorageStore,
  mirroredStore,
  type KeyValueStore,
} from "./stores";
import type { PageTimings } from "./timings";

/** Where the page keeps its own notes between loads. */
export interface CheckStorage {
  /** Outcomes the tester recorded. */
  results: KeyValueStore;
  /** Load figures of the first open. */
  firstOpen: KeyValueStore;
}

// Each note goes to local storage and to a cookie: the page runs in in-app
// browsers that may wipe or refuse one of the two, which check 3 finds out.
const DEVICE_STORAGE: CheckStorage = {
  results: mirroredStore(
    localStorageStore("ws.check.results"),
    cookieStore("ws_check_results"),
  ),
  firstOpen: mirroredStore(
    localStorageStore("ws.check.firstOpen"),
    cookieStore("ws_check_first_open"),
  ),
};

// Stand-in for the transfer note a customer copies into a banking app.
const SAMPLE_TRANSFER_NOTE = "WS TEST 0001";

interface CopiedReport {
  text: string;
  hasCopied: boolean;
}

interface DeviceCheckPageProps {
  diagnostics: Diagnostics;
  /** Load figures of the current page load. */
  timings: PageTimings;
  /** Zalo OA id for the "back to the chat" link; null while it is unknown. */
  oaId: string | null;
  /** Clean link of this page, without tracking parameters. */
  pageUrl: string;
  copyText?: CopyText;
  storage?: CheckStorage;
}

/**
 * Phase 0 of the storefront plan: what works for a web page opened inside
 * Zalo on a real phone, before the shop itself is built.
 */
export function DeviceCheckPage({
  diagnostics,
  timings,
  oaId,
  pageUrl,
  copyText = copyToClipboard,
  storage = DEVICE_STORAGE,
}: DeviceCheckPageProps) {
  const [results, setResult] = useStoredResults(storage.results);
  const firstOpen = useFirstOpenTimings(storage.firstOpen, timings);
  const [hasCopiedSample, setHasCopiedSample] = useState<boolean>();
  const [hasCopiedLink, setHasCopiedLink] = useState<boolean>();
  const [copiedReport, setCopiedReport] = useState<CopiedReport>();

  const { environment } = diagnostics;
  const statuses = checkStatuses(diagnostics, firstOpen.timings, results);
  const report = buildReport({
    diagnostics,
    firstOpenTimings: firstOpen.timings,
    timings,
    results,
    oaId,
  });

  const copySample = async (): Promise<void> => {
    const hasCopied = await copyText(SAMPLE_TRANSFER_NOTE);
    setHasCopiedSample(hasCopied);
    setResult("copy", hasCopied ? "pass" : "fail");
  };

  const copyLink = async (): Promise<void> =>
    setHasCopiedLink(await copyText(pageUrl));

  const copyReport = async (): Promise<void> => {
    const hasCopied = await copyText(report);
    setCopiedReport({ text: report, hasCopied });
  };

  // The button only confirms a copy of what is on screen now: once the result
  // changes, the clipboard holds an old one and the button offers to copy again.
  const reportButtonLabel =
    copiedReport?.text !== report
      ? messages.report.button
      : copiedReport.hasCopied
        ? messages.report.done
        : messages.report.failed;

  return (
    <div className="mx-auto max-w-120 px-4 pb-32">
      <header className="flex items-center gap-3 border-b-8 border-ink py-3">
        <img
          src="/logo.png"
          alt=""
          width={44}
          height={44}
          className="size-11"
        />
        <div>
          <p className="text-xl leading-none font-black tracking-tight">
            {messages.brand}
          </p>
          <p className="mt-1 text-[11px] leading-none font-bold tracking-widest text-muted uppercase">
            {messages.tagline}
          </p>
        </div>
      </header>

      <main>
        <h1 className="mt-5 text-4xl leading-none font-black tracking-tight">
          {messages.title}
        </h1>
        <p className="mt-3 text-sm leading-snug">{messages.intro}</p>

        <ol className="mt-5 border-t-4 border-ink">
          <CheckRow
            number={1}
            title={messages.zalo.title}
            status={statuses.zalo}
          >
            <p>
              {environment.isZalo
                ? messages.zalo.inside[environment.platform]
                : messages.zalo.outside}
            </p>
          </CheckRow>

          <CheckRow
            number={2}
            title={messages.speed.title}
            status={statuses.speed}
          >
            <SpeedCheck firstOpen={firstOpen} />
          </CheckRow>

          <CheckRow
            number={3}
            title={messages.memory.title}
            status={statuses.memory}
          >
            <MemoryCheck
              localVisits={diagnostics.localVisits}
              cookieVisits={diagnostics.cookieVisits}
              hasReportedForgotten={results.memory === "fail"}
              onReportForgotten={() => setResult("memory", "fail")}
            />
          </CheckRow>

          <CheckRow number={4} title={messages.qr.title} status={statuses.qr}>
            <QrSaveCheck
              results={results}
              canShareFiles={diagnostics.canShareFiles}
              onResult={setResult}
            />
          </CheckRow>

          <CheckRow
            number={5}
            title={messages.copy.title}
            status={statuses.copy}
          >
            <p>
              {messages.copy.sampleLabel}:{" "}
              <strong className="select-all">{SAMPLE_TRANSFER_NOTE}</strong>
            </p>
            <button type="button" onClick={copySample} className={ACTION_STYLE}>
              {messages.copy.button}
            </button>
            {hasCopiedSample !== undefined && (
              <p role="status" className="font-semibold">
                {hasCopiedSample ? messages.copy.done : messages.copy.failed}
              </p>
            )}
          </CheckRow>

          <CheckRow
            number={6}
            title={messages.oaChat.title}
            status={statuses.oaChat}
          >
            {oaId === null ? (
              <p>{messages.oaChat.missing}</p>
            ) : (
              <>
                <p>{messages.oaChat.hint}</p>
                <a href={zaloOaChatUrl(oaId)} className={ACTION_STYLE}>
                  {messages.oaChat.link}
                </a>
                <VerdictButtons
                  label={messages.oaChat.title}
                  value={results.oaChat}
                  onChange={(outcome) => setResult("oaChat", outcome)}
                />
              </>
            )}
          </CheckRow>

          <CheckRow
            number={7}
            title={messages.preview.title}
            status={statuses.preview}
          >
            <p>{messages.preview.hint}</p>
            <button type="button" onClick={copyLink} className={ACTION_STYLE}>
              {messages.preview.button}
            </button>
            {hasCopiedLink !== undefined && (
              <p role="status" className="font-semibold">
                {hasCopiedLink
                  ? messages.preview.done
                  : messages.preview.failed}
              </p>
            )}
            <VerdictButtons
              label={messages.preview.title}
              value={results.preview}
              onChange={(outcome) => setResult("preview", outcome)}
            />
          </CheckRow>
        </ol>

        <dl className="mt-4 space-y-1 text-xs leading-snug">
          <div>
            <dt className="inline font-bold">{messages.info.source}: </dt>
            <dd className="inline">
              {diagnostics.source ?? messages.info.noSource}
            </dd>
          </div>
          <div>
            <dt className="inline font-bold">{messages.info.screen}: </dt>
            <dd className="inline">{diagnostics.screen}</dd>
          </div>
          <div>
            <dt className="inline font-bold">{messages.info.browser}: </dt>
            <dd className="inline break-all">{diagnostics.userAgent}</dd>
          </div>
        </dl>

        <section
          aria-label={messages.report.title}
          className="mt-6 border-t-4 border-ink pt-3"
        >
          <h2 className="text-base font-extrabold">{messages.report.title}</h2>
          <p className="mt-1 text-xs text-muted">{messages.report.hint}</p>
          <pre className="mt-2 border border-ink p-2 font-mono text-[11px] leading-snug break-all whitespace-pre-wrap select-all">
            {report}
          </pre>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t-4 border-ink bg-paper px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-120">
          <button
            type="button"
            onClick={copyReport}
            className="h-12 w-full bg-brand text-sm font-black tracking-wide text-ink uppercase"
          >
            {reportButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
