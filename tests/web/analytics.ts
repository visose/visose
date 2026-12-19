import assert from "node:assert/strict";
import { extname, join } from "node:path";
import test, { type TestContext } from "node:test";
import type { Page } from "playwright";
import { browserContext } from "./browser.ts";
import { repoRoot, webReleasePath } from "../../scripts/files.ts";

const origin = "https://visose.com";
const id = "G-0P4KTCKRFM";
const storageKey = "visose.analytics";
type GoogleWindow = Window & { dataLayer?: IArguments[] };

function commands(page: Page) {
  return page.evaluate(() =>
    ((window as GoogleWindow).dataLayer ?? []).map((entry) =>
      Array.from(entry),
    ),
  );
}

async function events(page: Page) {
  return (await commands(page))
    .filter(([command]) => command === "event")
    .map(([, name, params]) => ({ name, params }));
}

async function eventNames(page: Page) {
  return (await events(page)).map(({ name }) => name);
}

// Serve the release files locally. No request can reach Google or the contact API.
async function fixture(t: TestContext, delayTag?: Promise<void>) {
  const context = await browserContext(t);
  const state = { tags: 0, inquiries: 0, accepted: true };
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.href === "https://www.googletagmanager.com/gtag/js?id=" + id) {
      state.tags++;
      await delayTag;
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    if (url.origin !== origin) return route.fallback();
    if (url.pathname === "/api/contact") {
      state.inquiries++;
      return route.fulfill({
        status: state.accepted ? 202 : 503,
        json: { ok: state.accepted, simulated: false, fieldErrors: {} },
      });
    }
    const file = extname(url.pathname)
      ? url.pathname
      : join(url.pathname, "index.html");
    return route.fulfill({ path: join(repoRoot, webReleasePath, file) });
  });
  const page = await context.newPage();
  return { state, context, page, toggle: page.getByRole("switch") };
}

test("GA4 defaults on and honors opt-outs across tabs and visits", async (t) => {
  const { state, context, page, toggle } = await fixture(t);
  await page.goto(origin + "/privacy#analytics");
  assert.equal(await toggle.isChecked(), true);
  assert.equal(state.tags, 1);
  assert.deepEqual(await eventNames(page), ["page_view"]);
  const config = (await commands(page)).find(
    ([command]) => command === "config",
  );
  assert.partialDeepStrictEqual(config?.[2], {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    send_page_view: false,
    page_location: origin + "/privacy",
  });

  const other = await context.newPage();
  await other.goto(origin + "/projects/robots");
  assert.partialDeepStrictEqual((await events(other))[0]?.params, {
    content_group: "Robots",
  });
  await context.addCookies([
    { name: "_ga", value: "first", url: origin },
    {
      name: "_ga_" + id.slice(2),
      value: "second",
      domain: ".visose.com",
      path: "/",
    },
    { name: "unrelated", value: "keep", url: origin },
  ]);
  await toggle.uncheck();
  await other.waitForFunction(
    (key) => Reflect.get(window, key) === true,
    "ga-disable-" + id,
  );
  assert.deepEqual(
    (await context.cookies()).map((cookie) => cookie.name),
    ["unrelated"],
  );
  await other.close();
  const before = state.tags;
  await page.reload();
  assert.equal(await toggle.isChecked(), false);
  assert.deepEqual(await commands(page), []);
  assert.equal(state.tags, before);
  await toggle.check();
  await page.waitForFunction(() =>
    (window as GoogleWindow).dataLayer?.some(
      ([command]) => command === "event",
    ),
  );
  assert.equal(state.tags, before + 1);
});

test("contact and service clicks record intent without sending link details", async (t) => {
  const { page } = await fixture(t);
  await page.goto(origin + "/projects/robots");
  // Keep the report in this document and avoid launching a mail client.
  await page.evaluate(() => {
    document.addEventListener("click", (event) => event.preventDefault());
  });
  await page.locator('header a[href="/contact"]').first().click();
  await page.locator('main a[href^="/services/"]').first().click();
  await page.locator('main a[href^="/contact?"]').first().click();
  await page.locator('footer a[href^="mailto:"]').click();
  assert.deepEqual(await eventNames(page), [
    "page_view",
    "robots_services_click",
    "discuss_project_click",
    "email_click",
  ]);
  assert.doesNotMatch(
    JSON.stringify(await commands(page)),
    /mailto:|info@|area=/,
  );
});

test("only accepted inquiries count and no private data reaches GA4", async (t) => {
  const { state, page } = await fixture(t);
  await page.goto(
    origin +
      "/contact?area=Robots%20support%20or%20development&email=private%40example.com#private",
    { referer: "https://www.google.com/search?q=private%40example.com" },
  );
  const submit = page.locator("#contact-form [type=submit]");
  await submit.click();
  assert.equal(state.inquiries, 0);
  assert.deepEqual(await eventNames(page), ["page_view"]);
  await page.locator("#name").fill("Private Example");
  await page.locator("#email").fill("private@example.com");
  await page.locator("#message").fill("Private project details.");
  state.accepted = false;
  await submit.click();
  await page.locator('#form-status[data-state="error"]').waitFor();
  assert.deepEqual(await eventNames(page), [
    "page_view",
    "inquiry_start",
    "inquiry_error",
  ]);

  state.accepted = true;
  await page.locator("#contact-form").evaluate((form: HTMLFormElement) => {
    form.requestSubmit();
    form.requestSubmit();
  });
  await page.locator('#form-status[data-state="success"]').waitFor();
  assert.equal(state.inquiries, 2);
  assert.deepEqual(await eventNames(page), [
    "page_view",
    "inquiry_start",
    "inquiry_error",
    "generate_lead",
  ]);
  assert.partialDeepStrictEqual((await events(page)).at(-1)?.params, {
    content_group: "Robots",
    page_location: origin + "/contact",
    page_referrer: "https://www.google.com/",
  });
  assert.doesNotMatch(
    JSON.stringify(await commands(page)),
    /Private Example|private@|private%40|Private project|#private/,
  );
  await page.locator("#new-inquiry").click();
  await page.locator("#message").fill("Another inquiry");
  assert.equal((await eventNames(page)).at(-1), "inquiry_start");
});

test("previous opt-outs expire and a new opt-out stops a delayed tag", async (t) => {
  const delayed = Promise.withResolvers<void>();
  const { state, page, toggle } = await fixture(t, delayed.promise);
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key)) {
      const choice = { accepted: false, expires: Date.now() + 86400000 };
      localStorage.setItem(key, JSON.stringify(choice));
    }
  }, storageKey);
  await page.goto(origin + "/privacy");
  assert.equal(await toggle.isChecked(), false);
  assert.equal(state.tags, 0);
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({ accepted: false, expires: Date.now() - 1000 }),
      ),
    storageKey,
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await toggle.isChecked(), true);
  await toggle.uncheck();
  delayed.resolve();
  await page.waitForLoadState();
  assert.equal(state.tags, 1);
  assert.deepEqual(await events(page), []);
});

test("blocked storage keeps analytics off", async (t) => {
  const { state, page, toggle } = await fixture(t);
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("Storage blocked");
    };
  });
  await page.goto(origin + "/privacy");
  await toggle.click();
  assert.equal(await toggle.isChecked(), false);
  assert.deepEqual(await commands(page), []);
  assert.equal(state.tags, 0);
});

test("an opt-out survives reload while storage is read-only", async (t) => {
  const { state, page, toggle } = await fixture(t);
  await page.goto(origin + "/privacy");
  assert.equal(await toggle.isChecked(), true);

  function blockWrites() {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  }
  await page.evaluate(blockWrites);
  await toggle.uncheck();
  await page.addInitScript(blockWrites);
  await page.reload();
  assert.equal(await toggle.isChecked(), false);
  await toggle.click();
  assert.equal(await toggle.isChecked(), false);
  assert.deepEqual(await commands(page), []);
  assert.equal(state.tags, 1);
});
