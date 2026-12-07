// The contact form's rules, shared by the form (src/components/contact/ContactFormSection.tsx,
// which checks as you type) and the API (src/app/api/contact/route.ts, which is the gate). No
// React here: the route imports it.
//
// Since 2026-12-03 a problem is a CODE, not a sentence: the API answers in no language, and the
// form shows the code in the page's (src/content/<lang>/contact.ts, `problems`). The wording still
// follows Part 11: say what is wrong, then what to do, never "Invalid" or "required".

import { hasNonAsciiEmailChar, isEmail } from "./email";

export type ContactField = "name" | "email" | "businessName" | "topic" | "message";

export type ContactValues = Record<ContactField, string>;

/** The order the form shows its fields in (and the error summary lists them). */
export const CONTACT_FIELDS: ContactField[] = ["name", "email", "businessName", "topic", "message"];

export const REQUIRED: ReadonlySet<ContactField> = new Set(["name", "email", "topic", "message"]);

export const MAX_LENGTHS: Record<ContactField, number> = {
  name: 100,
  email: 200,
  businessName: 150,
  topic: 100,
  message: 5000,
};

/**
 * The topics, as the codes the form sends. Their labels are the dictionary's (contact.form.topics);
 * the e-mail to the team uses the English one. A code, so translating a label never breaks the
 * check below (until 2026-12-03 the form sent the English label and the API compared it).
 */
export const TOPIC_CODES = ["getting-started", "billing", "technical", "xero", "other"] as const;
export type TopicCode = (typeof TOPIC_CODES)[number];

export function isTopicCode(value: string): value is TopicCode {
  return (TOPIC_CODES as readonly string[]).includes(value);
}

/** What is wrong with a field: the form turns it into a sentence in the page's language. */
export type FieldProblem =
  | { code: "empty" }
  | { code: "emailAscii" }
  | { code: "tooLong"; max: number }
  | { code: "badTopic" }
  | { code: "emailIncomplete" };

/**
 * The one problem with a field's value, or null. `stage`:
 * - 'typing'    - only what is wrong the moment it is typed (a non-English character, too long);
 *                 never "empty" and never "unfinished", which typing has not finished yet;
 * - 'left'      - the field was left: an unfinished email now counts too;
 * - 'submitted' - everything, empty required fields included.
 */
export function fieldProblem(
  field: ContactField,
  rawValue: string,
  stage: "typing" | "left" | "submitted",
): FieldProblem | null {
  const value = rawValue.trim();
  if (!value) {
    return stage === "submitted" && REQUIRED.has(field) ? { code: "empty" } : null;
  }
  if (field === "email" && hasNonAsciiEmailChar(value)) return { code: "emailAscii" };
  const max = MAX_LENGTHS[field];
  if (value.length > max) return { code: "tooLong", max };
  if (field === "topic" && !isTopicCode(value)) return { code: "badTopic" };
  if (field === "email" && stage !== "typing" && !isEmail(value))
    return { code: "emailIncomplete" };
  return null;
}

/** Every field's problem at submit time; empty when the message can be sent. */
export function contactProblems(
  values: ContactValues,
): Partial<Record<ContactField, FieldProblem>> {
  const out: Partial<Record<ContactField, FieldProblem>> = {};
  for (const field of CONTACT_FIELDS) {
    const problem = fieldProblem(field, values[field] ?? "", "submitted");
    if (problem) out[field] = problem;
  }
  return out;
}

/** The API's error codes (src/app/api/contact/route.ts); the form says each in the page's language. */
export type ContactErrorCode =
  "unreadable" | "too_large" | "fix_fields" | "not_sent" | "rate_limited" | "post_only";
