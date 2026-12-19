import { compileWebsite } from "./content.ts";

// Raw imports give Markdown edits the same live reload as Astro templates.
const documents = import.meta.glob<string>("./**/*.md", {
  base: "../content",
  eager: true,
  query: "?raw",
  import: "default",
});
const website = compileWebsite(documents);
export const { pages, serviceAreas, caseStudies, routes } = website;

export type Page = (typeof pages)[keyof typeof pages];
export type Section = Page["sections"][number];
export type Project = (typeof website.projects)[number];
export type SelectedProject = (typeof pages.home.selectedWork)[number];

export function section(page: Page, id: string) {
  const result = page.sections.find((entry) => entry.id === id);
  if (!result) throw new Error(`Missing section: ${page.key}/${id}`);
  return result;
}
