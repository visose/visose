import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { repoRoot, webBuildPath, webReleasePath } from "../scripts/files.ts";
import { siteOrigin } from "./src/lib/website.ts";
import { robotsDownloadBadge } from "./src/lib/images.ts";

export function websiteConfig(target: "review" | "release") {
  const release = target === "release";
  const tag = "https://www.googletagmanager.com";
  const sources = release
    ? `'self' ${tag} https://*.google-analytics.com https://*.analytics.google.com`
    : "'self'";
  const images = release ? `${sources} ${robotsDownloadBadge}` : sources;

  return defineConfig({
    site: siteOrigin,
    devToolbar: { enabled: false },
    outDir: resolve(repoRoot, release ? webReleasePath : webBuildPath),
    cacheDir: resolve(repoRoot, "artifacts/cache/astro"),
    trailingSlash: "never",
    markdown: { syntaxHighlight: false },
    security: {
      csp: {
        scriptDirective: { resources: release ? ["'self'", tag] : ["'self'"] },
        directives: [
          "form-action 'none'",
          "object-src 'none'",
          "base-uri 'self'",
          `connect-src ${sources}`,
          `img-src ${images}`,
        ],
      },
    },
    server: {
      host: "127.0.0.1",
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
      },
    },
    vite: {
      define: {
        "import.meta.env.PUBLIC_RELEASE": release,
      },
      plugins: [tailwindcss()],
      cacheDir: resolve(repoRoot, "artifacts/cache/vite"),
      server: { proxy: { "/api/contact": "http://127.0.0.1:7071" } },
    },
  });
}

export default websiteConfig("review");
