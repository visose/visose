import { hash } from "node:crypto";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { htmlToHast, type HastNode } from "satteri";
import sharp from "sharp";
import illustrationHashes from "./illustrations.json" with { type: "json" };
import {
  illustrationQuality,
  robotsDownloadBadge,
} from "../web/src/lib/images.ts";
import {
  listFiles,
  readSources,
  repoRoot,
  webBuildPath,
  webReleasePath,
} from "./files.ts";
import { compileWebsite } from "../web/src/lib/content.ts";
import { siteOrigin } from "../web/src/lib/website.ts";

const wordmark = "/brand/visose.svg";
const fontPath =
  /^\/_astro\/dm-sans-latin-standard-normal\.[a-z0-9_-]+\.woff2$/i;
const fontSha256 =
  "ca72d2bcea8f4daa783dbdfa2d9b46068c3ce38168e05918fb867aa453b4f890";
const imageSha256: Record<string, string> = {
  "/brand/visose-share.png":
    "19cea92eed035028f13c8a348ec4cdf6b5aff1f35a216a189e60e4cf51b51fdc",
  "/brand/visose-square.png":
    "02b4a14f31ebf0ab62fefc4c78bdc6be9ef188feee1fb234754986c0cedefdb6",
};
const publicImages = new Set([
  wordmark,
  "/favicon.svg",
  "/brand/icon-arm.svg",
  "/brand/icon-cad.svg",
  "/brand/icon-plugins.svg",
  "/brand/robots.svg",
  ...Object.keys(imageSha256),
]);
const publicFiles = new Set([
  ...publicImages,
  "/fonts/DM-Sans-OFL.txt",
  "/staticwebapp.config.json",
]);
const blockedPatterns: [string, RegExp][] = [
  [
    "private note or publication marker",
    /\b(?:PRIVATE\s+COMMERCIAL|DO\s+NOT\s+PUBLISH|PRIVATE\s+PLACEHOLDER|Private Case Notes|Protected Historical Record)\b/i,
  ],
  ["non-public mailbox", /\b(?!info@)[a-z0-9._%+-]+@visose\.com\b/i],
  [
    "local filesystem path",
    /(?:\b[a-z]:[\\/]|file:\/{2,}|\\\\[a-z0-9._-]+\\)/i,
  ],
  [
    "private Microsoft or accounting URL",
    /https?:\/\/[^\s<>"']*(?:sharepoint\.com|onedrive\.live\.com|outlook\.office(?:365)?\.com|freeagent\.com)/i,
  ],
  [
    "credential in URL",
    /https?:\/\/[^\s/?#<>"']+@|(?:[?&]|&amp;)(?:access_token|refresh_token|api_key|sig|signature|token)=[^\s&#<>"']+/i,
  ],
  ["personal telephone link", /(?:href\s*=\s*["']tel:|["']tel:\+)/i],
  [
    "secret or credential",
    /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----|\b(?:github_pat_[a-z0-9_]{20,}|gh[pousr]_[a-z0-9]{20,}|sk-(?:proj-)?[a-z0-9_-]{20,})\b|(?:AccountKey|SharedAccessSignature)\s*=\s*[^\s;]{12,}|(?:client_secret|clientSecret|password|access_token|refresh_token)["']?\s*[:=]\s*["'][^"'\s]{12,}["']/i,
  ],
];

function decodedText(text: string) {
  return text
    .replace(/\\u([0-9a-f]{4})/gi, (_, value) =>
      String.fromCharCode(parseInt(value, 16)),
    )
    .replace(/\\x([0-9a-f]{2})/gi, (_, value) =>
      String.fromCharCode(parseInt(value, 16)),
    )
    .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, decimal) =>
      String.fromCodePoint(parseInt(hex ?? decimal, hex ? 16 : 10)),
    )
    .replace(/%([0-9a-f]{2})/gi, (_, value) =>
      String.fromCharCode(parseInt(value, 16)),
    )
    .replaceAll("\\/", "/");
}

const hashes: Record<string, string> = illustrationHashes;

function illustrationName(path: string) {
  const name = /^\/_astro\/([a-z0-9-]+)\.[\w-]+_[\w-]+\.webp$/.exec(path)?.[1];
  return name && Object.hasOwn(hashes, name) ? name : undefined;
}

// Pinned binaries are checked in full, including metadata.
function readApproved(file: string, expected: string) {
  const bytes = readFileSync(file);
  if (hash("sha256", bytes) !== expected)
    throw new Error(
      basename(file) + ": binary asset differs from its inspected SHA-256",
    );
  return bytes;
}

function inspectedSource(root: string, name: string) {
  return readApproved(
    join(root, "web/src/illustrations", name + ".webp"),
    hashes[name],
  );
}

function scanText(
  label: string,
  text: string,
  errors: string[],
  release = false,
) {
  const decoded = decodedText(text);
  for (const [description, pattern] of blockedPatterns)
    if (pattern.test(text) || pattern.test(decoded))
      errors.push(label + ": " + description);

  if (!release) return;
  if (/local-review|This is a local simulation/i.test(decoded))
    errors.push(label + ": local review content cannot be released");
  if (
    /Draft notice|must be completed and checked before|does not describe a live inquiry system/i.test(
      decoded,
    )
  )
    errors.push(label + ": privacy notice is incomplete");
}

function throwIfInvalid(errors: string[]) {
  if (errors.length)
    throw new Error(
      "Publication guard failed:\n- " + [...new Set(errors)].join("\n- "),
    );
}

function validateSource() {
  const source = join(repoRoot, "web/src");
  const assets = join(repoRoot, "web/public");
  const { pages, projects } = compileWebsite(readSources());
  const errors: string[] = [];
  const contract = "shared/contact-form.json";
  scanText(contract, readFileSync(join(repoRoot, contract), "utf8"), errors);
  if (!pages.contact.html.includes('href="mailto:info@visose.com"'))
    errors.push("Missing current company contact mailbox");

  const files = listFiles(source);
  const diagrams = new Set(
    projects
      .filter((p) => p.diagram)
      .map((p) => "/components/project-diagrams/" + p.id + ".astro"),
  );
  for (const name of Object.keys(hashes)) inspectedSource(repoRoot, name);
  for (const path of files) {
    if (
      path.startsWith("/components/project-diagrams/") &&
      !diagrams.delete(path)
    )
      errors.push(path + ": missing diagram content");
    const name = /^\/illustrations\/([a-z0-9-]+)\.webp$/.exec(path)?.[1];
    if (name && Object.hasOwn(hashes, name)) continue;
    if (!/\.(astro|ts|css|json|md)$/i.test(path))
      errors.push(path + ": unexpected frontend source file");
    else
      scanText(
        "web/src" + path,
        readFileSync(join(source, path), "utf8"),
        errors,
      );
  }
  for (const path of diagrams)
    errors.push(path + ": missing diagram component");

  const paths = listFiles(assets);
  for (const path of publicFiles)
    if (!paths.has(path))
      errors.push(path + ": listed public asset is missing");
  for (const path of paths) {
    const file = join(assets, path);
    if (!publicFiles.has(path)) errors.push(path + ": unexpected public asset");
    else if (imageSha256[path]) readApproved(file, imageSha256[path]);
    else scanText(path, readFileSync(file, "utf8"), errors);
  }
  throwIfInvalid(errors);
  return files.size + paths.size + 1;
}

type Element = Extract<HastNode, { type: "element" }>;

function* elements(node: HastNode): Generator<Element> {
  if (node.type === "element") yield node;
  if ("children" in node)
    for (const child of node.children) yield* elements(child);
}

function checkImage(
  route: string,
  { src, alt, srcSet }: Element["properties"],
  release: boolean,
  variants: Map<string, number>,
  errors: string[],
) {
  const name = typeof src === "string" && illustrationName(src);
  const badge =
    release && route === "/projects/robots" && src === robotsDownloadBadge;
  if (typeof src !== "string" || (!name && !publicImages.has(src) && !badge)) {
    errors.push(
      `${route}: image must have a local listed source or an approved badge`,
    );
    return;
  }
  if (src === wordmark && alt !== "visose")
    errors.push(`${route}: wordmark alt text must be visose`);
  else if (alt === undefined)
    errors.push(`${route}: image is missing its alt attribute`);

  if (!srcSet && !name) return;
  for (const part of String(srcSet ?? "").split(",")) {
    const match = /^(\S+)\s+([1-9]\d*)w$/.exec(part.trim());
    const path = match?.[1];
    const width = Number(match?.[2]);
    if (!name || !path || illustrationName(path) !== name)
      errors.push(route + ": invalid responsive image candidate");
    else if (variants.has(path) && variants.get(path) !== width)
      errors.push(route + ": conflicting widths for " + path);
    else variants.set(path, width);
  }
}

function checkPage(
  route: string,
  html: string,
  release: boolean,
  variants: Map<string, number>,
  errors: string[],
) {
  const ids = new Set<string>();
  const links = new Set<string>();
  const document = Array.from(elements(htmlToHast(html)));
  const tags = Object.groupBy(document, (node) => node.tagName);
  for (const {
    properties: { id, href, src },
  } of document) {
    if (typeof id === "string") {
      if (ids.has(id)) errors.push(route + ": duplicate HTML ID");
      ids.add(id);
    }
    for (const url of [href, src])
      if (typeof url === "string" && /^[/#]/.test(url)) links.add(url);
  }
  for (const image of tags.img ?? [])
    checkImage(route, image.properties, release, variants, errors);

  function meta(name: string, attribute = "name") {
    const tag = tags.meta?.find(
      ({ properties }) => String(properties[attribute]).toLowerCase() === name,
    );
    return String(tag?.properties.content ?? "");
  }
  const policy = meta("content-security-policy", "httpEquiv");
  if (!/(?:^|;)\s*form-action\s+'none'\s*(?:;|$)/i.test(policy))
    errors.push(route + ": CSP must block native form submission");

  if (!release && meta("visose-build") !== "local-review")
    errors.push(route + ": missing local-review build marker");
  const robots = meta("robots");
  if (!release || route === "/404") {
    if (!/noindex/i.test(robots) || !/nofollow/i.test(robots))
      errors.push(route + ": expected noindex, nofollow");
  } else {
    const canonicals = tags.link?.filter(
      ({ properties }) => String(properties.rel).toLowerCase() === "canonical",
    );
    if (
      canonicals?.length !== 1 ||
      canonicals[0].properties.href !== siteOrigin + route
    )
      errors.push(route + ": missing or incorrect canonical URL");
    if (/noindex|nofollow/i.test(robots))
      errors.push(route + ": release page must allow indexing");
  }
  const title = tags.title?.[0]?.children[0];
  if (
    tags.h1?.length !== 1 ||
    tags.title?.length !== 1 ||
    title?.type !== "text" ||
    !title.value.trim() ||
    !meta("description").trim()
  )
    errors.push(route + ": expected one page heading, title and description");
  return { ids, links };
}

async function validateIllustrations(
  root: string,
  dist: string,
  outputs: Set<string>,
  variants: Map<string, number>,
) {
  const errors: string[] = [];
  // Every optimized file must be referenced and reproducible from an inspected source.
  for (const path of variants.keys())
    if (!outputs.has(path)) errors.push(path + ": missing responsive image");
  for (const [name, paths] of Map.groupBy(outputs, illustrationName)) {
    if (!name) continue;
    const input = inspectedSource(root, name);
    const source = await sharp(input).metadata();
    await Promise.all(
      paths.map(async (path) => {
        const width = variants.get(path);
        if (!width) {
          errors.push(path + ": unreferenced illustration");
          return;
        }
        const output = readFileSync(join(dist, path));
        const info = await sharp(output).metadata();
        if (
          info.width !== width ||
          info.width > source.width ||
          info.height > source.height
        )
          throw new Error(path + ": incorrect image dimensions");
        const expected = await sharp(input)
          .resize({ width, height: info.height, withoutEnlargement: true })
          .webp({ quality: illustrationQuality })
          .toBuffer();
        if (!expected.equals(output))
          errors.push(path + ": not derived from the inspected illustration");
      }),
    );
  }
  return errors;
}

export async function validateDist({
  root = repoRoot,
  release = false,
  routes = compileWebsite(readSources(root)).routes,
}: { root?: string; release?: boolean; routes?: string[] } = {}) {
  const dist = join(root, release ? webReleasePath : webBuildPath);
  const outputs = listFiles(dist);
  const errors: string[] = [];
  const pageRoutes = new Map([["/404.html", "/404"]]);
  for (const route of routes)
    pageRoutes.set(
      route === "/" ? "/index.html" : route + "/index.html",
      route,
    );

  const pages = new Map<string, ReturnType<typeof checkPage>>();
  const variants = new Map<string, number>();
  for (const path of outputs) {
    scanText(path, path, errors, release);
    if (illustrationName(path)) continue;
    const file = join(dist, path);
    const expected = fontPath.test(path) ? fontSha256 : imageSha256[path];
    if (expected) {
      readApproved(file, expected);
      continue;
    }
    const text = readFileSync(file, "utf8");
    scanText(path, text, errors, release);
    const route = pageRoutes.get(path);
    if (route)
      pages.set(route, checkPage(route, text, release, variants, errors));
    else if (
      !publicFiles.has(path) &&
      path !== "/robots.txt" &&
      path !== "/sitemap.xml" &&
      !/^\/_astro\/[a-z0-9_.-]+\.(js|css)$/i.test(path)
    )
      errors.push(path + ": unexpected emitted file");
  }
  for (const route of pageRoutes.values())
    if (!pages.has(route)) errors.push(`Missing route: ${route}`);
  errors.push(...(await validateIllustrations(root, dist, outputs, variants)));
  for (const [route, { links }] of pages) {
    for (const href of links) {
      if (href.startsWith("//") || href.includes("\\")) {
        errors.push(`${route}: invalid internal URL`);
        continue;
      }
      const url = new URL(href, siteOrigin + route);
      const destination = pages.get(url.pathname);
      if (!destination && !outputs.has(url.pathname))
        errors.push(`${route}: missing destination ${href}`);
      if (
        url.hash &&
        destination &&
        !destination.ids.has(decodeURIComponent(url.hash.slice(1)))
      )
        errors.push(`${route}: missing anchor ${href}`);
    }
  }
  if (
    release &&
    !readFileSync(join(dist, "robots.txt"), "utf8").includes("Allow: /")
  )
    errors.push("Release robots.txt must allow indexing");
  throwIfInvalid(errors);
  return outputs.size;
}

if (process.argv[1] === import.meta.filename) {
  const mode = process.argv.slice(2).join(" ");
  if (!["--source", "--dist", "--dist --release"].includes(mode))
    throw new Error("Use --source, --dist, or --dist --release");
  const count =
    mode === "--source"
      ? validateSource()
      : await validateDist({ release: mode === "--dist --release" });
  console.log(`Publication guard passed (${mode}, ${count} files).`);
}
