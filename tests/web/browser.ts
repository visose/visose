import assert from "node:assert/strict";
import { after, type TestContext } from "node:test";
import { chromium, type BrowserContextOptions } from "playwright";
import { robotsBadges } from "../../web/src/lib/images.ts";

const browser = await chromium.launch({ channel: "msedge" });
after(() => browser.close());

export async function browserContext(
  t: TestContext,
  options: BrowserContextOptions = {},
) {
  const context = await browser.newContext({
    ...options,
    serviceWorkers: "block",
  });
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  // Tests register their explicit routes last, so unmatched requests end here.
  await context.route("**/*", (route) => {
    if (robotsBadges.includes(route.request().url())) return route.abort();
    errors.push("Unexpected request: " + route.request().url());
    return route.abort();
  });
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return context;
}
