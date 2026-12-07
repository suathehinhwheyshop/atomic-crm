import { useEffect, useState } from "react";

import { ACTION_STYLE, VerdictButtons } from "./CheckRow";
import { messages } from "./messages";
import type { Outcome, ResultId, Results } from "./results";

const QR_IMAGE_URL = "/qr-sample.png";
const QR_FILE_NAME = "wheyshop-qr.png";

// null while the image is being fetched.
type ShareFile = File | "unavailable" | null;

// Not failures of the device: the tester closed the share sheet without
// choosing anything, or tapped again while it was still open.
const HARMLESS_SHARE_ERRORS = ["AbortError", "InvalidStateError"];

interface QrSaveCheckProps {
  results: Results;
  canShareFiles: boolean;
  onResult: (id: ResultId, outcome: Outcome) => void;
}

/**
 * Three ways a customer could save a payment QR from an in-app browser:
 * long-press, a download link, and the system share sheet.
 */
export function QrSaveCheck({
  results,
  canShareFiles,
  onResult,
}: QrSaveCheckProps) {
  const [shareFile, setShareFile] = useState<ShareFile>(null);
  const [hasShareFailed, setHasShareFailed] = useState(false);

  // The share sheet only opens straight from a tap, so the image is fetched
  // ahead of time rather than inside the tap handler.
  useEffect(() => {
    if (!canShareFiles) return;
    let isCurrent = true;
    fetch(QR_IMAGE_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`QR image: HTTP ${response.status}`);
        return response.blob();
      })
      .then((blob) => new File([blob], QR_FILE_NAME, { type: "image/png" }))
      // Without the image there is nothing to share: the tap says so.
      .catch((): ShareFile => "unavailable")
      .then((file) => {
        if (isCurrent) setShareFile(file);
      });
    return () => {
      isCurrent = false;
    };
  }, [canShareFiles]);

  const share = async (): Promise<void> => {
    setHasShareFailed(false);
    if (!(shareFile instanceof File)) {
      setHasShareFailed(true);
      return;
    }
    try {
      await navigator.share({ files: [shareFile] });
    } catch (error: unknown) {
      const isHarmless =
        error instanceof DOMException &&
        HARMLESS_SHARE_ERRORS.includes(error.name);
      if (!isHarmless) setHasShareFailed(true);
    }
  };

  return (
    <>
      <img
        src={QR_IMAGE_URL}
        alt={messages.qr.imageAlt}
        width={176}
        height={176}
        className="size-44 rounded-xl border border-line"
      />
      <p className="text-muted">{messages.qr.note}</p>

      <div className="space-y-2">
        <p className="font-semibold">a. {messages.qr.longPress}</p>
        <VerdictButtons
          label={messages.qr.longPress}
          value={results.qrLongPress}
          onChange={(outcome) => onResult("qrLongPress", outcome)}
        />
      </div>

      <div className="space-y-2">
        <p className="font-semibold">b. {messages.qr.download}</p>
        <a href={QR_IMAGE_URL} download={QR_FILE_NAME} className={ACTION_STYLE}>
          {messages.qr.downloadButton}
        </a>
        <VerdictButtons
          label={messages.qr.download}
          value={results.qrDownload}
          onChange={(outcome) => onResult("qrDownload", outcome)}
        />
      </div>

      <div className="space-y-2">
        <p className="font-semibold">c. {messages.qr.share}</p>
        {canShareFiles ? (
          <>
            <button
              type="button"
              onClick={share}
              disabled={shareFile === null}
              className={ACTION_STYLE}
            >
              {messages.qr.shareButton}
            </button>
            {hasShareFailed && (
              <p role="status" className="font-semibold">
                {messages.qr.shareFailed}
              </p>
            )}
            <VerdictButtons
              label={messages.qr.share}
              value={results.qrShare}
              onChange={(outcome) => onResult("qrShare", outcome)}
            />
          </>
        ) : (
          <p className="text-muted">{messages.qr.shareUnsupported}</p>
        )}
      </div>
    </>
  );
}
