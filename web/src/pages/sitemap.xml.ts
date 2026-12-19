import { routes } from "../lib/pages";
import { siteOrigin } from "../lib/website";

export function GET() {
  const urls = routes.map(
    (route) => `<url><loc>${siteOrigin}${route}</loc></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
