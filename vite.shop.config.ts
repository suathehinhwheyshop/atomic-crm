import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

const shopRoot = path.resolve(import.meta.dirname, "shop");

// Link-preview crawlers need absolute Open Graph URLs. Cloudflare Pages sets
// CF_PAGES_URL at build time; SHOP_SITE_URL overrides it once the shop has its
// own domain. Empty locally, which leaves root-relative URLs.
const readSiteUrl = (): string => {
  const raw = process.env.SHOP_SITE_URL || process.env.CF_PAGES_URL || "";
  if (raw === "") return "";
  const url = new URL(raw);
  if (url.protocol !== "https:") {
    throw new Error(`The shop site URL must start with https://: "${raw}"`);
  }
  // The value is written into index.html, so only the origin is kept.
  return url.origin;
};

const injectSiteUrl = (): Plugin => {
  const siteUrl = readSiteUrl();
  return {
    name: "shop-site-url",
    transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", () => siteUrl),
  };
};

// The storefront has its own HTML entry (language, title, link-preview tags),
// so unlike the ops and prototype apps it uses shop/ as the Vite root instead
// of the shared index.html at the repository root.
export default defineConfig({
  root: shopRoot,
  server: {
    port: 5177,
    // The dev server only answers on this machine. To try the page on a phone
    // over Wi-Fi, pass --host; even then it serves nothing but the storefront
    // and its dependencies, not the rest of the repository.
    fs: {
      allow: [shopRoot, path.resolve(import.meta.dirname, "node_modules")],
    },
  },
  plugins: [react(), tailwindcss(), injectSiteUrl()],
  build: {
    outDir: path.resolve(import.meta.dirname, "dist-shop"),
    emptyOutDir: true,
  },
});
