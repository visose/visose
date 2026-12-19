import { parseFrontmatter } from "astro/markdown";
import { z } from "astro/zod";
import { hastToHtml, markdownToHast, type HastNode } from "satteri";
import { workTypes } from "./contact.ts";
import * as schema from "./metadata.ts";

function isContentLink(value: string) {
  return /^(?:\/(?!\/)[a-z0-9/#?=&._%-]*|#[a-z][a-z0-9-]*|https:\/\/[^\s<>"']+|mailto:[^\s<>"']+)$/i.test(
    value,
  );
}

const bodyTag = /^(p|strong|em|a|code|pre|blockquote|ul|ol|li|br|hr|del)$/;

// A standalone link is an action. In loose lists it is wrapped in a paragraph.
function singleLink(node: HastNode): string | undefined {
  if (node.type !== "element") return;
  const content = node.children.filter(
    (child) => child.type !== "text" || child.value.trim(),
  );
  const [child] = content;
  if (content.length !== 1 || child?.type !== "element") return;
  if (child.tagName === "p") return singleLink(child);
  return child.tagName === "a" ? String(child.properties.href) : undefined;
}

function parseDocument(path: string, source: string) {
  const { frontmatter, content } = parseFrontmatter(source);
  function checkLink({ url }: { url: string }) {
    if (!isContentLink(url))
      throw new Error(`${path}: unsafe or unsupported link`);
  }
  const tree = markdownToHast(content, {
    features: { headingAttributes: true },
    mdastPlugins: [{ name: "links", link: checkLink, definition: checkLink }],
  });
  if (tree.type !== "root") throw new Error(`${path}: expected a document`);

  function prepare(node: HastNode, topLevel = false) {
    if (node.type === "text") return;
    if (node.type !== "element" || !bodyTag.test(node.tagName))
      throw new Error(`${path}: unsupported Markdown`);
    if (node.tagName === "p" && singleLink(node))
      node.properties.className = ["prose-action"];
    if (
      topLevel &&
      node.tagName === "ul" &&
      node.children.every(
        (item) => item.type === "text" || /^[#/]/.test(singleLink(item) ?? ""),
      )
    )
      node.properties.className = ["related-links"];
    for (const child of node.children) prepare(child);
  }

  function render(nodes: HastNode[]) {
    const html = hastToHtml(nodes).trim();
    if (!html) throw new Error(`${path}: empty section`);
    return html;
  }

  const intro: HastNode[] = [];
  let body = intro;
  const sections = [];
  const ids = new Set(["introduction"]);
  for (const node of tree.children) {
    if (
      node.type !== "element" ||
      (node.tagName !== "h2" && node.tagName !== "h3")
    ) {
      prepare(node, true);
      body.push(node);
      continue;
    }
    const { id } = node.properties;
    const [title] = node.children;
    if (
      typeof id !== "string" ||
      !schema.id.safeParse(id).success ||
      ids.has(id) ||
      Object.keys(node.properties).length !== 1 ||
      node.children.length !== 1 ||
      title?.type !== "text" ||
      !schema.text.safeParse(title.value).success
    )
      throw new Error(
        `${path}: headings need unique explicit IDs and plain text`,
      );
    const level = node.tagName === "h2" ? 2 : 3;
    if (!sections.length && level !== 2)
      throw new Error(`${path}: the first section needs a level 2 heading`);
    ids.add(id);
    body = [];
    sections.push({ id, heading: title.value, level, body });
  }
  return {
    meta: frontmatter,
    html: render(intro),
    sections: sections.map(({ body, ...section }) => ({
      ...section,
      html: render(body),
    })),
  };
}

export function compileWebsite(sources: Record<string, string>) {
  const remaining = new Map(Object.entries(sources));
  function read<T>(path: string, shape: z.ZodType<T>) {
    const source = remaining.get(path);
    if (source === undefined) throw new Error(`Missing content: ${path}`);
    remaining.delete(path);
    const { meta, ...body } = parseDocument(path, source);
    const result = shape.safeParse(meta);
    if (!result.success)
      throw new Error(
        `${path}: invalid metadata\n${z.prettifyError(result.error)}`,
      );
    return { ...result.data, ...body };
  }

  function page<T>(key: string, shape: z.ZodType<T>, route = "/" + key) {
    return { key, route, ...read(`./pages/${key}.md`, shape) };
  }

  function servicePage<T extends z.infer<typeof schema.inquiryPage>>(
    key: string,
    shape: z.ZodType<T>,
    route?: string,
  ) {
    const service = page(key, shape, route);
    const inquiry = service.sections.find(({ id }) =>
      id.startsWith("discuss-"),
    );
    if (!inquiry) throw new Error(`${key}: missing inquiry section`);
    return {
      ...service,
      inquiry,
      sections: service.sections.filter((section) => section !== inquiry),
    };
  }

  const catalog = page("projects", schema.catalog);
  if (catalog.sections.length)
    throw new Error(
      "projects.md: use groups to order individual project documents",
    );
  const robots = page("robots", schema.inquiryPage, "/projects/robots");
  const ids = new Set<string>();
  function claimId(id: string) {
    if (ids.has(id)) throw new Error(`projects.md: duplicate ID ${id}`);
    ids.add(id);
  }

  const groups = catalog.groups.map(({ projects, ...group }) => {
    claimId(group.id);
    const entries = projects.map((id) => {
      claimId(id);
      const {
        title: heading,
        sections,
        caseStudy: study,
        ...project
      } = read(`./projects/${id}.md`, schema.project);
      const caseStudy = study && {
        ...study,
        title: `${study.title ?? heading} - visose`,
        slug: study.slug ?? id,
        service: study.service ?? group.service,
      };
      const details = sections.map(({ id: suffix, heading, html, level }) => {
        if (level !== 2)
          throw new Error(`${id}.md: project details use level 2 headings`);
        const anchor = `${id}-${suffix}`;
        claimId(anchor);
        return { id: anchor, heading, html };
      });
      return {
        id,
        group: group.id,
        href: caseStudy
          ? `/projects/${caseStudy.slug}`
          : id === robots.key
            ? robots.route
            : `${catalog.route}#${id}`,
        heading,
        ...project,
        caseStudy,
        details,
      };
    });
    return { ...group, projects: entries };
  });
  const projects = groups.flatMap((group) => group.projects);
  const byId = new Map(projects.map((project) => [project.id, project]));

  function withWork<
    T extends {
      key: string;
      selectedWork: z.infer<typeof schema.selectedWork>;
    },
  >({ selectedWork, ...content }: T) {
    const seen = new Set<string>();
    const entries = selectedWork.map(({ project: id, ...entry }) => {
      const project = byId.get(id);
      if (!project) throw new Error(`${content.key}.md: unknown project ${id}`);
      if (seen.has(id))
        throw new Error(`${content.key}.md: duplicate project ${id}`);
      seen.add(id);
      return { ...entry, project };
    });
    return { ...content, selectedWork: entries };
  }

  const projectGroups = groups.map(({ service: key, ...group }) => {
    const service = withWork(
      servicePage(key, schema.service, `/services/${key}`),
    );
    return { ...group, service: { ...service, group: group.id } };
  });
  const serviceAreas = projectGroups.map((group) => group.service);
  const pages = {
    home: withWork(page("home", schema.home, "/")),
    services: servicePage("services", schema.inquiryPage),
    projects: { ...catalog, groups: projectGroups },
    robots,
    about: page("about", schema.page),
    contact: page("contact", schema.page),
    company: page("company", schema.page),
    privacy: page("privacy", schema.page),
  };
  if (remaining.size)
    throw new Error(
      `Unreferenced content: ${[...remaining.keys()].join(", ")}`,
    );
  const services = [pages.services, ...serviceAreas];
  for (const { key, action } of [...services, robots])
    if (!workTypes.includes(action.area))
      throw new Error(`${key}: unknown inquiry work type`);
  const caseStudies = [];
  for (const project of projects) {
    const study = project.caseStudy;
    if (!study) continue;
    const service = services.find((page) => page.key === study.service);
    if (!service)
      throw new Error(`${project.id}: unknown service ${study.service}`);
    const { action } = service;
    caseStudies.push({
      project,
      study,
      service,
      action: { ...action, label: study.inquiryLabel ?? action.label },
    });
  }
  const routes = [
    ...Object.values(pages).map((page) => page.route),
    ...serviceAreas.map((service) => service.route),
    ...caseStudies.map(({ project }) => project.href),
  ];
  if (new Set(routes).size !== routes.length)
    throw new Error("Website routes must be unique");
  return { pages, serviceAreas, projects, caseStudies, routes };
}
