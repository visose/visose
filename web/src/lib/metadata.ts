import { z } from "astro/zod";

export const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const text = z
  .string()
  .refine(
    (value) => !!value.trim() && !/[<>\r\n]/.test(value),
    "Expected single-line plain text",
  );

const node = z.strictObject({
  label: text,
  items: z.array(text).min(1).max(4),
});
const diagram = z.strictObject({
  title: text,
  nodes: z
    .record(z.string(), node)
    .refine((nodes) => Object.keys(nodes).length > 0),
  caption: text,
});
export type DiagramNode = z.infer<typeof node>;
export type ProjectDiagram = z.infer<typeof diagram>;

export const project = z.strictObject({
  title: text,
  format: text,
  diagram: diagram.optional(),
  caseStudy: z
    .strictObject({
      title: text.optional(),
      slug: id.optional(),
      service: id.optional(),
      description: text,
      inquiryLabel: text.optional(),
    })
    .optional(),
});

export const page = z.strictObject({
  title: text,
  description: text,
  heading: text,
});
export const catalog = page.extend({
  workLabels: z.strictObject({ heading: text, all: text, related: text }),
  groups: z
    .array(
      z.strictObject({
        id,
        heading: text,
        shortHeading: text,
        service: id,
        projects: z.array(id).min(1),
      }),
    )
    .min(1),
});

export const selectedWork = z
  .array(
    z.strictObject({
      project: id,
      description: text,
      anchor: id.optional(),
    }),
  )
  .min(1);
export const home = page.extend({
  action: z
    .strictObject({ label: text })
    .transform((action) => ({ ...action, href: "/contact" })),
  selectedWork,
});
export const inquiryPage = page.extend({
  action: z.strictObject({ label: text, area: text }).transform((action) => ({
    ...action,
    href: `/contact?area=${encodeURIComponent(action.area)}`,
  })),
});
export const service = inquiryPage.extend({ id, icon: id, selectedWork });
