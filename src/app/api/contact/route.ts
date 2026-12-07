import { NextResponse } from "next/server";
import { sendContactEmail, type ContactSubmission } from "@/lib/graph-mailer";
import {
  contactProblems,
  isTopicCode,
  type ContactErrorCode,
  type ContactValues,
} from "@/lib/contactRules";
import { check, clientIp } from "@/lib/rate-limit";
import { english } from "@/content";
import { enabledLocales } from "@/i18n/locales";

export const runtime = "nodejs";

// Replies follow the house envelope, with a CODE where a sentence used to be (2026-12-03):
// {"error": "<code>"}, plus `fields` (each input's problem code) when input is refused, with 422,
// and `retryAfter` (seconds) with 429. The form says each code in the page's language
// (src/content/<lang>/contact.ts); the API itself speaks none.
const fail = (
  error: ContactErrorCode,
  status: number,
  extra: object = {},
  init: ResponseInit = {},
) => NextResponse.json({ error, ...extra }, { ...init, status });

// Mirrors the client-side limits (which are only a UX guard) so the server never
// rejects something the UI just promised, then adds an hourly ceiling the client
// does not enforce — that one is the real backstop against sustained abuse.
const RULES = [
  { limit: 2, windowMs: 60 * 1000 }, // burst: 2 per minute
  { limit: 5, windowMs: 10 * 60 * 1000 }, // matches the form's 5 per 10 minutes
  { limit: 10, windowMs: 60 * 60 * 1000 }, // ceiling: 10 per hour
];

/** Reject bodies large enough to be an attack rather than a message. */
const MAX_BODY_BYTES = 20_000;

/** A human cannot fill this form in under three seconds. */
const MIN_FILL_MS = 3_000;

/** Generic reply for anything we silently drop, so probes learn nothing. */
const SILENT_OK = { ok: true };

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  // Same-origin form posts from some browsers omit Origin; allow only if there is
  // also no cross-site referer. Anything with a foreign Origin is rejected.
  if (!origin) return true;

  try {
    const host = request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The same rules the form checks as you type (lib/contactRules.ts) - here they are the gate. */
function validate(body: Record<string, unknown>): {
  data?: ContactSubmission;
  fields?: ReturnType<typeof contactProblems>;
} {
  const get = (key: string) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");

  const data: ContactValues = {
    name: get("name"),
    email: get("email"),
    businessName: get("businessName"),
    topic: get("topic"),
    message: get("message"),
  };

  const fields = contactProblems(data);
  if (Object.keys(fields).length || !isTopicCode(data.topic)) return { fields };
  // The team reads English: the topic's English label, and the language the visitor wrote from
  // (a segment from the language list, or "unknown").
  const locale = get("locale");
  return {
    data: {
      ...data,
      topic: english.contact.form.topics[data.topic],
      locale: enabledLocales().some((l) => l.segment === locale) ? locale : "unknown",
    },
  };
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  // 1. Reject cross-site posts outright.
  if (!isAllowedOrigin(request)) {
    return fail("unreadable", 403);
  }

  // 2. Rate limit before doing any work, so floods stay cheap to reject.
  const { allowed, retryAfter } = check(`contact:${ip}`, RULES);
  if (!allowed) {
    return fail(
      "rate_limited",
      429,
      { retryAfter },
      { headers: { "Retry-After": String(retryAfter) } },
    );
  }

  // 3. Refuse oversized payloads without buffering them.
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return fail("too_large", 413);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return fail("too_large", 413);
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("unreadable", 400);
  }

  // 4. Honeypot — real users never see this field, bots fill everything.
  if (typeof body.company === "string" && body.company.length > 0) {
    console.warn("[contact] honeypot triggered", { ip });
    return NextResponse.json(SILENT_OK);
  }

  // 5. Timing check — a form completed instantly was not typed by a person. The form always
  // sends renderedAt, so a body without a usable one did not come from it: dropped too. (Until
  // 2026-10-26 a missing renderedAt skipped this check entirely.)
  const renderedAt = Number(body.renderedAt);
  const elapsed = Date.now() - renderedAt;
  if (!Number.isFinite(renderedAt) || renderedAt <= 0 || elapsed < MIN_FILL_MS) {
    console.warn("[contact] submitted too fast or without a fill time", { ip, elapsed });
    return NextResponse.json(SILENT_OK);
  }

  const { data, fields } = validate(body);
  if (!data) {
    return fail("fix_fields", 422, { fields });
  }

  try {
    await sendContactEmail(data);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed:", err);
    return fail("not_sent", 500);
  }
}

/** Anything other than POST is not a valid way to reach this endpoint. */
export async function GET() {
  return fail("post_only", 405);
}
