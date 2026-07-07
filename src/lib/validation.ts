import { z } from "zod";

// One schema, used on BOTH sides: react-hook-form validates with it in the
// browser, and the API route re-validates with it on the server. Never trust
// client-only validation — the server check is the real gate.
export const submissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  targetRole: z.enum([
    "SOFTWARE_ENGINEERING",
    "DATA",
    "PRODUCT_MANAGEMENT",
    "CYBERSECURITY",
    "IT_SUPPORT",
    "OTHER",
  ]),
  focusNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

// `z.infer` derives the TypeScript type from the schema at compile time, so
// the validated shape and the static type can never disagree.
export type SubmissionInput = z.infer<typeof submissionSchema>;

// What POST /api/submissions receives: the form fields plus the storage path
// returned by the direct-to-Supabase upload. `.extend()` builds on the base
// schema instead of duplicating it.
export const submissionApiSchema = submissionSchema.extend({
  filePath: z.string().min(1).max(300),
  // Honeypot: a visually-hidden field real users never fill. Bots do.
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")),
});

export const eventSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(150),
  description: z.string().trim().min(1, "Description is required").max(2000),
  startsAt: z.coerce.date(), // `coerce` accepts the string a <input type="datetime-local"> produces
  location: z.string().trim().max(200).optional().or(z.literal("")),
  link: z.string().trim().url("Must be a valid URL").max(500).optional().or(z.literal("")),
  isPublished: z.boolean(),
});

export type EventInput = z.infer<typeof eventSchema>;
