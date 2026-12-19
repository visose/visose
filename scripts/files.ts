import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const repoRoot = join(import.meta.dirname, "..");
export const webBuildPath = "artifacts/build/Visose.Web";
export const webReleasePath = "artifacts/release/Visose.Web";

// Keep disk paths comparable with the root-relative URLs in generated pages.
export function listFiles(directory: string) {
  const files = new Set<string>();
  for (const entry of readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (entry.isSymbolicLink())
      throw new Error(`Unexpected symlink: ${entry.name}`);
    if (entry.isFile()) {
      const path = relative(directory, join(entry.parentPath, entry.name));
      files.add("/" + path.replaceAll(sep, "/"));
    }
  }
  return files;
}

export function readSources(root = repoRoot) {
  const sources: Record<string, string> = {};
  for (const folder of ["pages", "projects"]) {
    const dir = join(root, "web/src/content", folder);
    for (const path of listFiles(dir)) {
      if (!/^\/[^/]+\.md$/.test(path))
        throw new Error(`Unexpected content entry: ${folder}${path}`);
      sources[`./${folder}${path}`] = readFileSync(join(dir, path), "utf8");
    }
  }
  return sources;
}
