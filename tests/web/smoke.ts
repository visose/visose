import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Page } from "playwright";
import { browserContext } from "./browser.ts";
import { AxeBuilder } from "@axe-core/playwright";
import { compileWebsite } from "../../web/src/lib/content.ts";
import { readSources, repoRoot } from "../../scripts/files.ts";

const address = new URL(
  process.env.VISOSE_QA_ORIGIN ?? "http://127.0.0.1:4321",
);
assert(
  address.protocol === "http:" &&
    ["127.0.0.1", "localhost"].includes(address.hostname) &&
    address.pathname === "/" &&
    !address.search &&
    !address.hash &&
    !address.username &&
    !address.password,
  "Smoke checks require a loopback review site",
);
const output = resolve(repoRoot, "artifacts/playwright");
const { routes, serviceAreas, projects, caseStudies } =
  compileWebsite(readSources());

await mkdir(output, { recursive: true });

async function reviewPage(
  t: TestContext,
  { width = 390, javaScriptEnabled = true } = {},
) {
  const context = await browserContext(t, {
    baseURL: address.origin,
    viewport: { width, height: 900 },
    javaScriptEnabled,
  });
  await context.route(
    (url) => url.origin === address.origin,
    (route) => route.continue(),
  );
  const page = await context.newPage();
  page.on("dialog", (dialog) => dialog.dismiss());
  return page;
}

const startupTargets: Record<string, string> = {
  "/": "#home-title",
  "/projects": ".project-case",
  "/projects/robots": "#reference-groups",
};

// Load the same route without and then with its enhancement scripts.
async function checkFirstPaint(page: Page, route: string, target: string) {
  await page.route(
    route,
    async (request) => {
      const response = await request.fetch();
      await request.fulfill({
        response,
        body: (await response.text()).replace(
          /<script\b[^>]*\btype="module"[^>]*>[\s\S]*?<\/script>/g,
          "",
        ),
      });
    },
    { times: 1 },
  );

  function layout() {
    return page.evaluate(async (selector) => {
      await document.fonts.ready;
      const header = document.querySelector(".site-header")!;
      const content = document.querySelector(selector)!;
      return {
        background: getComputedStyle(header).backgroundColor,
        top: content.getBoundingClientRect().top + scrollY,
      };
    }, target);
  }

  await page.goto(route);
  const before = await layout();
  if (page.viewportSize()?.width === 390)
    assert(
      await page.locator("#primary-navigation").isHidden(),
      "Mobile navigation open at first paint",
    );
  if (route === "/projects")
    assert(
      await page.locator("#project-index-panel").isHidden(),
      "Project index open at first paint",
    );

  const response = await page.reload();
  const after = await layout();
  assert.equal(
    after.background,
    before.background,
    `${route}: header background changed`,
  );
  assert(
    Math.abs(after.top - before.top) < 1,
    `${route}: content shifted on startup`,
  );
  return response;
}

for (const width of [1440, 390]) {
  test(
    `layout, first paint and accessibility at ${width}px`,
    { timeout: 90000 },
    async (t) => {
      const page = await reviewPage(t, { width });
      for (const route of routes) {
        const target = startupTargets[route];
        const response = target
          ? await checkFirstPaint(page, route, target)
          : await page.goto(route);
        assert.equal(response?.status(), 200, route);
        assert(
          await page.getByRole("heading", { level: 1 }).isVisible(),
          route,
        );
        await page.evaluate(() => document.fonts.ready);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${route} overflows at ${width}px`,
        );
        const audit = await new AxeBuilder({ page }).analyze();
        assert.deepEqual(
          audit.violations,
          [],
          `Accessibility: ${route} at ${width}px`,
        );
        await page.screenshot({
          path: resolve(
            output,
            `smoke-${route.split("/").at(-1) || "home"}-${width}.png`,
          ),
        });
      }
      assert.equal((await page.goto("/missing-page"))?.status(), 404);
    },
  );

  test(`Robots reference search and navigation at ${width}px`, async (t) => {
    const page = await reviewPage(t, { width });
    await page.goto("/projects/robots");
    await page.evaluate(() => document.fonts.ready);
    const search = page.getByLabel("Search references", { exact: true });
    const firstReference = page.locator(".reference-list a").first();
    await search.scrollIntoViewIfNeeded();
    const searchTop = (await search.boundingBox())!.y;
    async function assertSearchPosition() {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      assert.equal((await search.boundingBox())!.y, searchTop);
    }
    await search.fill((await firstReference.textContent())!);
    await firstReference.waitFor({ state: "visible" });
    await assertSearchPosition();
    await search.fill("no-matching-reference-xyz");
    await assertSearchPosition();
    assert(await page.locator(".reference-empty").isVisible());
    await page.getByRole("button", { name: "Clear search" }).click();
    assert.equal(await search.inputValue(), "");
    await assertSearchPosition();
    assert(await page.locator(".reference-empty").isHidden());
    const jump = page.locator(".research-links a").first();
    const group = page.locator((await jump.getAttribute("href"))!);
    await search.fill("no-matching-reference-xyz");
    await jump.click();
    assert.equal(await search.inputValue(), "");
    assert.equal(await group.getAttribute("open"), "");
    await group.locator("summary").press("Enter");
    await jump.click();
    assert.equal(await group.getAttribute("open"), "");
  });
}

test("a homepage bookmark reveals its collapsed example in the viewport", async (t) => {
  const page = await reviewPage(t);
  await page.goto("/");
  const example = page.locator("main details:not([open]) article[id]").last();
  const id = await example.getAttribute("id");
  await page.goto("/#" + id);
  await page.waitForFunction(() => {
    const rect = document.querySelector(":target")?.getBoundingClientRect();
    return rect && rect.height > 0 && rect.top >= 0 && rect.top < innerHeight;
  });
});

test("mobile navigation dismisses and follows in-page and cross-page links", async (t) => {
  const page = await reviewPage(t);
  await page.goto("/services");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await menu.click();
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await menu.click();
  await page.locator("h1").click();
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await menu.click();
  await nav.locator('a[href="/services#project-requirements"]').click();
  await page.waitForURL("/services#project-requirements");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await menu.click();
  await nav.getByRole("link", { name: "Projects" }).click();
  await page.waitForURL("/projects");
});

test("project index restores the scroll position and follows project and case study anchors", async (t) => {
  const page = await reviewPage(t);
  const indexToggle = page.getByRole("button", {
    name: "Project index",
    exact: true,
  });
  const index = page.getByRole("navigation", { name: "Project index" });
  const { project } = caseStudies[0]!;
  const inlineProject = projects.find(
    (entry) => !entry.caseStudy && entry.diagram,
  )!;
  const inline = page.locator(`#${inlineProject.id}`);
  await page.goto(inlineProject.href);
  await page.waitForFunction((id) => {
    const entry = document.getElementById(id)!;
    const margin = parseFloat(getComputedStyle(entry).scrollMarginTop);
    return Math.abs(entry.getBoundingClientRect().top - margin) < 2;
  }, inlineProject.id);
  // A click during the page transition can scroll the sticky toggle before it lands.
  await page.evaluate(() => document.activeViewTransition?.finished);
  for (let cycle = 0; cycle < 2; cycle++) {
    const before = await inline.evaluate(
      (entry) => entry.getBoundingClientRect().top,
    );
    await indexToggle.click();
    await page.waitForFunction(
      () =>
        Math.abs(
          document.querySelector("#project-index")!.getBoundingClientRect().top,
        ) < 2,
    );
    if (cycle === 0) await indexToggle.click();
    else await indexToggle.press("Escape");
    await index.waitFor({ state: "hidden" });
    await page.waitForFunction(
      ([id, y]) =>
        Math.abs(document.getElementById(id)!.getBoundingClientRect().top - y) <
        2,
      [inlineProject.id, before] as const,
    );
  }
  const details = inline.locator("details").first();
  assert.equal(await details.getAttribute("open"), "");
  await details.locator("summary").press("Enter");
  assert.equal(await details.getAttribute("open"), null);

  // Start without a hash so Back cannot rely on an earlier fragment link.
  await page.goto("/projects");
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await inline.evaluate((row) => row.scrollIntoView({ behavior: "instant" }));
  const top = await inline.evaluate((row) => row.getBoundingClientRect().top);
  await indexToggle.click();
  await index.getByRole("link", { name: project.heading, exact: true }).click();
  const projectRow = page.locator(`article#${project.id}`);
  assert(await projectRow.evaluate((row) => row === document.activeElement));
  await page.goBack();
  await page.waitForFunction(
    ([id, y]) => {
      const row = document.getElementById(id)!;
      return (
        row === document.activeElement &&
        Math.abs(row.getBoundingClientRect().top - y) < 2
      );
    },
    [inlineProject.id, top] as const,
  );
  await page.goForward();
  const projectBookmark = `/projects#${project.id}`;
  await page.waitForURL(projectBookmark);
  await projectRow.getByRole("link", { name: /read case study/i }).click();
  await page.waitForURL(project.href);
  await page.getByRole("link", { name: "Back to projects" }).first().click();
  await page.waitForURL(projectBookmark);
  assert.equal(await projectRow.locator("details").count(), 0);
  const caseSection = "#" + project.details[0]!.id;
  await page.goto("/projects" + caseSection);
  await page.waitForURL(project.href + caseSection);
  assert(await page.locator(caseSection).isVisible());
  const inlineSection = "#" + inlineProject.details[0]!.id;
  await page.goto("/projects" + inlineSection);
  await page.locator(inlineSection).waitFor();
  assert.equal(await details.getAttribute("open"), "");
});

const message = "Local review of a CAD application inquiry.";
const budget = "EUR 20,000-30,000";
const contactUrl = "/api/contact";
async function fillInquiry(page: Page) {
  await page.locator("#name").fill("Example Buyer");
  await page.locator("#email").fill("buyer@example.com");
  await page.locator("#message").fill(message);
}

async function submitInquiry(page: Page, submit: () => Promise<void>) {
  const pending = page.waitForResponse(contactUrl);
  await submit();
  const response = await pending;
  assert.equal(response.status(), 202);
  assert.equal((await response.json()).simulated, true);
  await page.locator('#form-status[data-state="success"]').waitFor();
  return response.request().postDataJSON();
}

test("contact validation, failed submission, retry and reset", async (t) => {
  const page = await reviewPage(t);
  await page.goto("/contact");
  const button = page.locator("#send-enquiry");
  await button.click();
  assert.equal(
    await page.locator("#name").getAttribute("aria-invalid"),
    "true",
  );
  await fillInquiry(page);
  const optional = page.locator("#optional-details");
  assert(await page.locator("#budget").isHidden());
  await optional.locator("summary").click();
  const draft = page.locator("#message");
  const prompt = await draft.getAttribute("placeholder");
  await page.locator("#area").selectOption("Application development");
  assert.notEqual(await draft.getAttribute("placeholder"), prompt);
  assert.equal(await draft.inputValue(), message);
  await page.locator("#budget").fill(budget);
  await page.route(
    contactUrl,
    (route) =>
      route.fulfill({
        status: 503,
        json: { ok: false, simulated: true, fieldErrors: {} },
      }),
    { times: 1 },
  );
  await button.click();
  await page.locator('#form-status[data-state="error"]:focus').waitFor();
  assert.equal(await draft.inputValue(), message);
  assert.equal(await page.locator("#budget").inputValue(), budget);

  await submitInquiry(page, () => page.locator("#email").press("Enter"));
  assert(await button.isHidden());
  await page.getByRole("button", { name: "Send another inquiry" }).click();
  assert.equal(await page.locator("#name").inputValue(), "");
  assert.equal(await draft.getAttribute("placeholder"), prompt);
  assert(await page.locator("#name:focus").isVisible());
});

test("pending inquiries preserve the draft and reveal errors in optional fields", async (t) => {
  const page = await reviewPage(t);
  await page.goto("/contact");
  const button = page.locator("#send-enquiry");
  const optional = page.locator("#optional-details");
  const draft = page.locator("#message");
  await fillInquiry(page);
  const responseGate = Promise.withResolvers<void>();
  await page.route(
    contactUrl,
    async (route) => {
      await responseGate.promise;
      await route.fulfill({
        status: 400,
        json: {
          ok: false,
          simulated: true,
          fieldErrors: { budget: "Check this field." },
        },
      });
    },
    { times: 1 },
  );
  const pending = page.waitForRequest(contactUrl);
  await button.click();
  await pending;
  assert(await button.isDisabled());
  assert(
    await draft.evaluate((field) => {
      field.focus();
      return document.activeElement !== field;
    }),
  );
  responseGate.resolve();
  await page.locator("#budget[aria-invalid=true]:focus").waitFor();
  assert.equal(await optional.getAttribute("open"), "");
  await page.locator("#budget").fill(budget);
  assert(await page.locator("#form-status").isHidden());

  // A live-looking response must not be presented as a successful review submission.
  await page.route(
    contactUrl,
    (route) =>
      route.fulfill({
        json: { ok: true, simulated: false, fieldErrors: {} },
      }),
    { times: 1 },
  );
  await button.click();
  await page.locator('#form-status[data-state="error"]').waitFor();
  assert.equal(await draft.inputValue(), message);
});

test("inquiry links preselect the work type and submit it with the form", async (t) => {
  const page = await reviewPage(t);
  const optional = page.locator("#optional-details");
  await page.goto("/projects/robots");
  await page.getByRole("link", { name: "Discuss a robotics project" }).click();
  await page.waitForURL("/contact?area=Robots%20support%20or%20development");
  assert.equal(await optional.getAttribute("open"), null);
  assert.match(
    await optional.locator("summary").innerText(),
    /Robots support or development/,
  );
  assert.equal(
    await page.locator("#area").inputValue(),
    "Robots support or development",
  );

  const inquiryRoutes = [
    ...serviceAreas,
    ...caseStudies.map(({ project, service }) => ({
      route: project.href,
      action: service.action,
    })),
  ];
  for (const { route, action } of inquiryRoutes) {
    await page.goto(route);
    const inquiry = page.locator('main a[href^="/contact?area="]').last();
    await inquiry.click();
    await page.waitForURL(action.href);
    assert.equal(await optional.getAttribute("open"), null);
    assert.equal(await page.locator("#area").inputValue(), action.area);
  }

  // Case-study inquiries use the ordinary form and preserve the selected work type.
  const selectedWorkType = await page.locator("#area").inputValue();
  await fillInquiry(page);
  const submitted = await submitInquiry(page, () =>
    page.locator("#send-enquiry").click(),
  );
  assert.equal(submitted.area, selectedWorkType);
  assert.equal("project" in submitted, false);
});

test("navigation and references work without JavaScript and the form stays disabled", async (t) => {
  const page = await reviewPage(t, { javaScriptEnabled: false });
  await page.goto("/");
  assert(
    await page.getByRole("navigation", { name: "Main navigation" }).isVisible(),
  );
  await page.goto("/projects");
  assert(
    await page.getByRole("navigation", { name: "Project index" }).isVisible(),
  );
  await page.goto("/projects/robots");
  await page.locator(".reference-group summary").first().click();
  await page.locator(".reference-list a").first().waitFor({ state: "visible" });
  assert(await page.locator(".reference-search").isHidden());
  await page.goto("/contact");
  assert(await page.locator("#send-enquiry").isDisabled());
});
