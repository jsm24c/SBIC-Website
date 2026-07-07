import type { SubmissionStatus, TargetRole } from "@prisma/client";

// Prisma generates string-literal union types from the schema enums
// (e.g. TargetRole = "SOFTWARE_ENGINEERING" | "DATA" | ...). Typing these
// records as Record<TargetRole, string> means TS errors if the schema adds
// an enum value we forgot to label here — the map can never drift.
export const TARGET_ROLE_LABELS: Record<TargetRole, string> = {
  SOFTWARE_ENGINEERING: "Software Engineering",
  DATA: "Data Science / Analytics",
  PRODUCT_MANAGEMENT: "Product Management",
  CYBERSECURITY: "Cybersecurity",
  IT_SUPPORT: "IT Support",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  PENDING: "Pending",
  REVIEWED: "Reviewed",
  RESPONDED: "Responded",
};

export const SITE_NAME = "Society of Blacks in Computing";
export const SITE_SHORT_NAME = "SBIC";
export const SITE_TAGLINE = "Building the next generation of Black technologists at FSU.";

export const RESUME_BUCKET = "resumes";
export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5MB
