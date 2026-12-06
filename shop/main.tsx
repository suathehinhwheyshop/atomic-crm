import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./shop.css";
import App from "./App.tsx";
import { showCrash } from "./crashNotice";
import { collectDiagnostics } from "./device-check/diagnostics";

try {
  // Collected here, once per page load: doing it inside React would count the
  // visit twice under StrictMode.
  const diagnostics = collectDiagnostics();

  createRoot(document.getElementById("root")!, {
    onUncaughtError: showCrash,
  }).render(
    <StrictMode>
      <App diagnostics={diagnostics} />
    </StrictMode>,
  );
} catch (error: unknown) {
  showCrash(error);
}
