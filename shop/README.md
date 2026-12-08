# WheyShop storefront (`shop/`)

Customer-facing web shop opened from the WheyShop Zalo Official Account. It replaces
the third-party Zalo Mini App. The plan, with decisions and phases, is in
[`docs/plans/zalo-storefront-plan.html`](../docs/plans/zalo-storefront-plan.html).

## Status: phase 1 storefront UI (preview)

The storefront now serves the Direction 1 mobile shopping flow (`storefront/`):
home, deals (`/uu-dai`), category & search (`/danh-muc`), product detail
(`/san-pham/:slug`), cart (`/gio-hang`), one-page checkout (`/dat-hang`), and
order confirmation (`/don-hang`, `/don-hang/:code`). Until the Supabase backend
and full product workbook are connected, it runs against a 7-product verified
WheyShop seed catalog and persists cart/orders in browser storage.

The Phase 0 **device check** (`device-check/`) remains available at
`/device-check` for testing inside Zalo on real phones. Real-device findings on
2026-12-07 confirmed `Zalo iOS/...` on iPhone and showed that Android opens
links in a Chromium tab without a `Zalo` UA token (identified via Zalo's
`zarsrc`/`gidzl`/`utm_source=zalo` query parameters).

Three things about that report:

- The Zalo user-agent rule in `device-check/environment.ts` is an assumption until the
  report confirms it. The report carries the raw user agent and the full address of the
  page, including whatever Zalo appends to a link.
- Speed is judged on the **first open** on the device, which is kept in storage: the
  check list makes the tester reopen the page, and a reopen is faster because the files
  are cached. The report has both the first open and the current load.
- An open is counted once per arrival. A reload or a step back in history continues the
  same open, otherwise storage that only lasts one session would look persistent.

The check "back to the OA chat" needs the OA id in `config.ts`. It is not read from the
page address on purpose (see the comment there).

## Commands

```bash
npm run dev:shop       # dev server on http://localhost:5177
npm run build:shop     # production build into dist-shop/
npm run preview:shop   # serve the production build locally
npm run test:unit:app -- shop/   # tests (real browser, see vitest.config.ts)
```

`build:shop` does not run `tsc`, so a type error elsewhere in the repository cannot
block a storefront deploy. Types are checked by `npm run typecheck`.

The dev server answers on this machine only and serves nothing outside `shop/` and
`node_modules/`. To open it from a phone on the same Wi-Fi: `npm run dev:shop -- --host`.

## Layout

| Path | Role |
|---|---|
| `index.html` | HTML entry: language, title, link-preview (Open Graph) tags |
| `main.tsx`, `App.tsx` | Entry point and root component |
| `crashNotice.ts` | Shows the error instead of a blank page when the app breaks |
| `shop.css` | Tailwind entry and design tokens, separate from the CRM theme |
| `config.ts` | Shop-wide settings (Zalo OA id) |
| `public/` | Files served as-is: logo, favicon, link-preview image, `_headers` |
| `device-check/` | Phase 0 page, its logic and tests |

Unlike `ops/` and `prototype/`, the storefront uses `shop/` as its Vite root
(`vite.shop.config.ts`) because it needs its own HTML entry.

## Conventions

- Validate untrusted data (URL parameters, stored values) with `zod/mini`: the full
  `zod` entry adds about 19 kB gzip to the customer bundle.
- Customer-facing copy is Vietnamese and lives in `messages.ts` files; code, comments
  and tests stay in English.
- The Content Security Policy in `public/_headers` allows the site's own files and
  nothing else: no inline scripts or styles, no other origin. Widen one source list
  together with the feature that needs it.
- Keep `Intl` formatters out of code that runs on page load: building the first one
  takes tens of milliseconds on a slow phone.
- Hide all `[COMBO]` products (`group === "combo"` or `[COMBO]` prefix) from the Zalo
  storefront and omit Combo categories/sections (these are website-only variant clones).
- Loyalty & wallet rules: `1 point = 1đ`; redeem up to `10%` (`<= 100.000đ`) on any
  eligible order from `1.000.000đ`; always display full VND figures (`50.000đ`,
  `100.000đ`, `1.000.000đ`) rather than abbreviations like `50k`/`100k` in the wallet.
  VIP tier unlocks at `5.000.000đ` cumulative purchase history and grants VIP pricing
  plus 1 monthly `100.000đ` voucher for orders from `1.000.000đ`.
- Points ledger & sales-file sync: keep an append-only ledger keyed by normalized
  phone (`0xxxxxxxxx`) and deduplicated by `(order_code, source)`. Historical spend
  and points from Nov 2026 onward are imported from the owner's Sapo sales export
  (completed/paid orders only, excluding `thanh_ly` items, with automatic clawback
  entries on cancellations/returns).

## Hosting: Cloudflare Pages

| Setting | Value |
|---|---|
| Build command | `npm run build:shop` |
| Build output directory | `dist-shop` |
| Root directory | repository root (default) |
| Node.js version | read from `.nvmrc` |
| Build watch paths (include) | `shop/*`, `vite.shop.config.ts`, `package.json`, `package-lock.json` |
| `SHOP_SITE_URL` (optional variable) | Public `https://` origin once a custom domain is attached, e.g. `https://shop.example.com` |

Pages serves `index.html` for unknown paths as long as the build has no `404.html`,
which is what client-side routes need. Link-preview tags need absolute URLs: the build
takes the origin from `SHOP_SITE_URL`, else from the `CF_PAGES_URL` variable Pages
sets, and fails on a value that is not an `https://` URL.

`public/_headers` sets the security headers on every response and lets phones keep the
hashed files under `/assets/` for a year. To check after a deploy:

```bash
curl -sI https://<deployment>/any/unknown/path   # security headers, no long cache
curl -sI https://<deployment>/assets/<file>.js   # Cache-Control: ... immutable
```

A bare image opened in its own tab (for example after "Tải ảnh" in a browser that
ignores downloads) also gets the policy, so Chromium logs that it could not apply its
own inline styling to that view. The image still shows.
