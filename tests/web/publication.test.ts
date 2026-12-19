import assert from "node:assert/strict";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import test, { type TestContext } from "node:test";
import sharp from "sharp";
import { validateDist } from "../../scripts/validate-publication.ts";
import {
  readSources,
  repoRoot,
  webBuildPath,
  webReleasePath,
} from "../../scripts/files.ts";
import { compileWebsite } from "../../web/src/lib/content.ts";

const asset = "/_astro/home.example_small.webp";

test("Markdown compilation rejects unsafe content and conflicting IDs", () => {
  const sources = readSources();
  const about = "./pages/about.md";
  const robots = "./projects/robots.md";
  function rejects(path: string, source: string, reason: RegExp) {
    assert.throws(() => compileWebsite({ ...sources, [path]: source }), reason);
  }
  for (const content of [
    '<script>alert("example")</script>',
    "![Private image](/unapproved.png)",
    "[Unsafe link](javascript:alert)",
    "[Unsafe reference][link]\n\n[link]: javascript:alert",
    "## Extra attributes {#topic .class}\n\nText.",
    "## First {#duplicate}\n\nText.\n\n## Second {#duplicate}\n\nText.",
  ]) {
    rejects(
      about,
      `${sources[about]}\n\n${content}`,
      /unsupported|unsafe|unique/,
    );
  }
  rejects(
    about,
    sources[about]!.replace("title:", "unpublished: true\ntitle:"),
    /unpublished/,
  );
  for (const [slug, reason] of [
    ["robots", /routes must be unique/],
    ["../private", /caseStudy\.slug/],
  ] as const) {
    const study = `caseStudy:\n  slug: ${slug}\n  description: Example project\n`;
    rejects(
      robots,
      sources[robots]!.replace("format:", study + "format:"),
      reason,
    );
  }
});

const noIndex = '<meta name="robots" content="noindex, nofollow">';
const review = '<meta name="visose-build" content="local-review">' + noIndex;

function page(body = "", metadata = review) {
  return `<!doctype html><html><head><title>Example</title>
    <meta name="description" content="Example page">${metadata}
    <meta http-equiv="Content-Security-Policy" content="form-action 'none'">
    </head><body><h1>Example</h1>${body}</body></html>`;
}

async function fixture(t: TestContext, release = false) {
  const parent = resolve(repoRoot, "artifacts/tests/publication");
  await mkdir(parent, { recursive: true });
  const root = await mkdtemp(join(parent, "fixture-"));
  assert(root.startsWith(parent + sep));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dist = join(root, release ? webReleasePath : webBuildPath);
  await mkdir(dist, { recursive: true });
  await writeFile(join(dist, "404.html"), page("", release ? noIndex : review));
  async function check(html = page()) {
    await writeFile(join(dist, "index.html"), html);
    return validateDist({ root, routes: ["/"], release });
  }
  return { root, dist, check };
}

test("output guard rejects private content, unsafe assets and broken links", async (t) => {
  const { dist, check } = await fixture(t);
  await copyFile(
    join(repoRoot, "web/public/favicon.svg"),
    join(dist, "favicon.svg"),
  );
  await check(page("<img alt src=/favicon.svg><a href=#here id=here>OK</a>"));
  for (const [content, reason] of [
    ["Private Case Notes", /private note/],
    ["-----BEGIN PRIVATE KEY-----", /secret or credential/],
    ["https://example.org/model?view=1&amp;sig=test", /credential in URL/],
    ["https://example.org/model?access%5Ftoken=test", /credential in URL/],
    ["https://user:pass@example.org/file", /credential in URL/],
    ['<img alt src="/private-client-image.png">', /local listed source/],
    ["<img src=/favicon.svg>", /missing its alt/],
    ['<a href="/#missing">Missing</a>', /missing anchor/],
    ["<a href=&#47;missing>Missing</a>", /missing destination/],
    ['<i id="again"></i><b id=again></b>', /duplicate HTML ID/],
    [
      `<img alt src="${asset}" srcset="${asset} 300w, https://example.org/private.webp 600w">`,
      /invalid responsive image/,
    ],
  ] as const) {
    await assert.rejects(check(page(content)), reason);
  }
  await writeFile(join(dist, "unused.json"), '{"notes":"Private Case Notes"}');
  await assert.rejects(check(), /private note/);
});

test("optimized images must reproduce the approved artwork", async (t) => {
  const { root, dist, check } = await fixture(t);
  const html = page(`<img alt src="${asset}" srcset="${asset} 300w">`);
  await assert.rejects(check(html), /missing responsive image/);
  const original = "web/src/illustrations/home.webp";
  await mkdir(join(root, "web/src/illustrations"), { recursive: true });
  await copyFile(join(repoRoot, original), join(root, original));
  await mkdir(join(dist, "_astro"));
  await sharp({
    create: { width: 300, height: 196, channels: 3, background: "white" },
  })
    .webp()
    .toFile(join(dist, asset));
  await assert.rejects(check(html), /not derived from/);
});

test("original public images must match their inspected hashes", async (t) => {
  const { dist, check } = await fixture(t);
  await mkdir(join(dist, "brand"));
  const image = await readFile(
    join(repoRoot, "web/public/brand/visose-share.png"),
  );
  const path = join(dist, "brand/visose-share.png");
  await writeFile(path, image);
  await check();
  image[image.length - 1] ^= 1;
  await writeFile(path, image);
  await assert.rejects(
    check(),
    /binary asset differs from its inspected SHA-256/,
  );
});

test("release pages must be indexable and have the correct canonical", async (t) => {
  const { dist, check } = await fixture(t, true);
  const robots = join(dist, "robots.txt");
  await writeFile(robots, "User-agent: *\nAllow: /\n");
  await assert.rejects(check(), /local review content cannot be released/);
  const html = page("", '<link rel="canonical" href="https://visose.com/">');
  await check(html);
  await assert.rejects(
    check(html.replace("visose.com", "example.org")),
    /incorrect canonical/,
  );
  await writeFile(robots, "User-agent: *\nDisallow: /\n");
  await assert.rejects(check(html), /must allow indexing/);
});
