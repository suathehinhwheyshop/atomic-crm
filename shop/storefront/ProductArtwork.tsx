import type { ArtworkKind } from "./catalog";

interface ProductArtworkProps {
  kind: ArtworkKind;
  accentColor?: string;
  label?: string;
  className?: string;
}

export function ProductArtwork({
  kind,
  accentColor = "#fa4f26",
  label,
  className = "h-full w-full",
}: ProductArtworkProps) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      className={`grid place-items-center rounded-xl bg-paper/70 p-2 ${className}`}
    >
      {kind === "whey-tub" && (
        <svg viewBox="0 0 80 80" className="h-4/5 w-4/5" aria-hidden="true">
          <rect x="20" y="10" width="40" height="8" rx="3" fill="#231f20" />
          <rect x="16" y="18" width="48" height="52" rx="8" fill="#231f20" />
          <rect x="16" y="28" width="48" height="26" fill={accentColor} />
          <rect x="24" y="34" width="32" height="5" rx="2" fill="#ffffff" />
          <rect
            x="28"
            y="43"
            width="24"
            height="4"
            rx="2"
            fill="#ffffff"
            opacity="0.8"
          />
        </svg>
      )}
      {kind === "creatine-tub" && (
        <svg viewBox="0 0 80 80" className="h-4/5 w-4/5" aria-hidden="true">
          <rect x="22" y="18" width="36" height="8" rx="3" fill="#231f20" />
          <rect
            x="18"
            y="26"
            width="44"
            height="42"
            rx="7"
            fill={accentColor}
          />
          <rect x="18" y="36" width="44" height="18" fill="#fa4f26" />
          <rect x="25" y="42" width="30" height="5" rx="2" fill="#ffffff" />
        </svg>
      )}
      {kind === "vitamin-jar" && (
        <svg viewBox="0 0 80 80" className="h-4/5 w-4/5" aria-hidden="true">
          <rect x="26" y="12" width="28" height="8" rx="2.5" fill="#231f20" />
          <rect
            x="21"
            y="20"
            width="38"
            height="48"
            rx="9"
            fill="#ffffff"
            stroke="#d6d3ce"
            strokeWidth="2"
          />
          <rect x="22" y="31" width="36" height="24" fill={accentColor} />
          <circle cx="40" cy="43" r="6" fill="#ffffff" />
        </svg>
      )}
      {kind === "shaker" && (
        <svg viewBox="0 0 80 80" className="h-4/5 w-4/5" aria-hidden="true">
          <path d="M27 14h26l3 8H24z" fill="#fa4f26" />
          <rect x="35" y="9" width="10" height="5" rx="2" fill="#231f20" />
          <path d="M24 23h32l-4 47H28z" fill="#231f20" />
          <rect x="28" y="36" width="24" height="14" rx="3" fill="#fa4f26" />
        </svg>
      )}
      {kind === "pill-box" && (
        <svg viewBox="0 0 80 80" className="h-4/5 w-4/5" aria-hidden="true">
          <rect
            x="12"
            y="24"
            width="56"
            height="32"
            rx="7"
            fill={accentColor}
          />
          <rect
            x="16"
            y="28"
            width="14"
            height="24"
            rx="3"
            fill="#ffffff"
            opacity="0.9"
          />
          <rect
            x="33"
            y="28"
            width="14"
            height="24"
            rx="3"
            fill="#ffffff"
            opacity="0.9"
          />
          <rect
            x="50"
            y="28"
            width="14"
            height="24"
            rx="3"
            fill="#ffffff"
            opacity="0.9"
          />
        </svg>
      )}
    </div>
  );
}

export function SampleQrSvg({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 33 33"
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="h-28 w-28 shrink-0 rounded-lg border border-line bg-card p-2"
    >
      <path
        fill="#231f20"
        d="M0 0h7v1h-7zM9 0h5v1h-5zM15 0h4v1h-4zM20 0h3v1h-3zM24 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM12 1h2v1h-2zM19 1h2v1h-2zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h5v1h-5zM15 2h2v1h-2zM19 2h1v1h-1zM21 2h2v1h-2zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h2v1h-2zM16 3h2v1h-2zM19 3h3v1h-3zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM12 4h1v1h-1zM14 4h2v1h-2zM17 4h3v1h-3zM21 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM13 5h3v1h-3zM17 5h2v1h-2zM20 5h1v1h-1zM22 5h2v1h-2zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 8h2v1h-2zM11 8h4v1h-4zM17 8h5v1h-5zM24 8h3v1h-3zM3 10h6v1h-6zM12 10h5v1h-5zM20 10h6v1h-6zM1 12h4v1h-4zM9 12h8v1h-8zM21 12h9v1h-9zM4 14h6v1h-6zM14 14h7v1h-7zM24 14h6v1h-6zM0 16h5v1h-5zM9 16h6v1h-6zM18 16h8v1h-8zM29 16h4v1h-4zM3 18h7v1h-7zM13 18h6v1h-6zM22 18h8v1h-8zM1 20h6v1h-6zM11 20h5v1h-5zM19 20h9v1h-9zM4 22h5v1h-5zM12 22h7v1h-7zM22 22h6v1h-6zM0 24h5v1h-5zM10 24h5v1h-5zM19 24h10v1h-10zM0 26h7v1h-7zM9 26h4v1h-4zM16 26h8v1h-8zM27 26h4v1h-4zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h7v1h-7zM24 27h1v1h-1zM28 27h3v1h-3zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM13 28h4v1h-4zM22 28h7v1h-7zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM16 29h4v1h-4zM24 29h5v1h-5zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM11 30h4v1h-4zM17 30h5v1h-5zM28 30h5v1h-5zM0 31h1v1h-1zM6 31h1v1h-1zM11 31h3v1h-3zM17 31h3v1h-3zM27 31h6v1h-6zM0 32h7v1h-7zM11 32h3v1h-3zM16 32h4v1h-4zM24 32h5v1h-5z"
      />
    </svg>
  );
}
