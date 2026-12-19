import { isRelease } from "../lib/build";
import { siteOrigin } from "../lib/website";

export function GET() {
  return new Response(
    isRelease
      ? `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`
      : "User-agent: *\nDisallow: /\n",
  );
}
