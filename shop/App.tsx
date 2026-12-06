import { ZALO_OA_ID } from "./config";
import { DeviceCheckPage } from "./device-check/DeviceCheckPage";
import type { Diagnostics } from "./device-check/diagnostics";
import { usePageTimings } from "./device-check/timings";

interface AppProps {
  diagnostics: Diagnostics;
}

// Phase 0 has a single page. The storefront routes replace this in phase 1.
export default function App({ diagnostics }: AppProps) {
  const timings = usePageTimings();
  const { origin, pathname } = window.location;

  return (
    <DeviceCheckPage
      diagnostics={diagnostics}
      timings={timings}
      oaId={ZALO_OA_ID || null}
      pageUrl={`${origin}${pathname}`}
    />
  );
}
