import { z } from "astro/zod";
import definition from "../../../shared/contact-form.json" with { type: "json" };
import { id, text } from "./metadata.ts";

const field = z.strictObject({
  name: id,
  label: text,
  required: z.boolean(),
  hint: text.optional(),
  autocomplete: text.optional(),
});
const input = field
  .extend({
    type: z.enum(["text", "email", "textarea"]),
    placeholder: text.optional(),
    error: text.optional(),
    maxLength: z.int().positive(),
  })
  .refine(
    (field) => !!field.error || (!field.required && field.type !== "email"),
    "Missing field error",
  );
const select = field.extend({
  type: z.literal("select"),
  placeholder: text,
  error: text,
  options: z
    .record(text, text.nullable())
    .refine((options) => Object.keys(options).length > 0),
});
const contact = z.strictObject({
  maxBodyBytes: z.int().positive(),
  form: z
    .array(z.discriminatedUnion("type", [input, select]))
    .refine(
      (fields) =>
        new Set(fields.map((field) => field.name)).size === fields.length,
      "Duplicate contact field",
    ),
  optionalDetails: text,
  submit: text,
  sendAnother: text,
  success: text,
  error: text,
  sending: text,
  pending: text,
  invalidFields: text,
  invalid: text,
  tooLong: text.includes("{maxLength}"),
});

export const contactForm = contact.parse(definition);
export type ContactField = (typeof contactForm.form)[number];

const area = contactForm.form.find((field) => field.name === "area");
if (area?.type !== "select") throw new Error("Missing contact work types.");
export const workTypes = Object.keys(area.options);
