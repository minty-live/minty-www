"use client";

import { useState, useEffect, useRef } from "react";
import Icon from "@/components/ui/Icon";
import AnimatedContent from "@/animations/landing/heroanim";
import { useEmailInput } from "@/lib/emailInput";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { localizedHref } from "@/i18n/locales";
import { useLocale } from "@/i18n/LocaleProvider";
import { useDict } from "@/i18n/DictionaryProvider";
import { fmt } from "@/i18n/format";
import { withLink } from "@/i18n/withLink";
import type { Dictionary } from "@/content/types";
import {
  CONTACT_FIELDS,
  MAX_LENGTHS,
  REQUIRED,
  TOPIC_CODES,
  contactProblems,
  fieldProblem,
  type ContactErrorCode,
  type ContactField,
  type ContactValues,
  type FieldProblem,
} from "@/lib/contactRules";

// Rate limiting: at most MAX_SUBMISSIONS within WINDOW_MS, plus a COOLDOWN_MS
// gap between any two sends. Timestamps persist so a page reload can't reset it.
const STORAGE_KEY = "minty:contact:submissions";
const MAX_SUBMISSIONS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const COOLDOWN_MS = 30 * 1000; // 30 seconds between sends

type Status = "idle" | "sending" | "sent" | "error";

/** Reads submission timestamps, dropping any that fall outside the window. */
function readRecentSubmissions(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - WINDOW_MS;
    return parsed.filter((t): t is number => typeof t === "number" && t > cutoff);
  } catch {
    // Corrupt or unavailable storage (e.g. Safari private mode) — fail open.
    return [];
  }
}

/** The recent submissions plus one made now. */
function withThisSubmission(): number[] {
  return [...readRecentSubmissions(), Date.now()];
}

function recordSubmission(timestamps: number[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timestamps));
  } catch {
    // Storage unavailable — in-memory state still guards this session.
  }
}

type ContactText = Dictionary["contact"];

/** A field's problem code as a sentence in the page's language. */
function problemText(field: ContactField, problem: FieldProblem, t: ContactText): string {
  const p = t.problems;
  switch (problem.code) {
    case "empty":
      return p.empty[field];
    case "emailAscii":
      return p.emailAscii;
    case "tooLong": {
      // Grouped the same way in every language ("5,000"), as the English text always was.
      const max = problem.max.toLocaleString("en-US");
      return fmt(p.tooLong, { field: p.subjects[field], max });
    }
    case "badTopic":
      return p.badTopic;
    case "emailIncomplete":
      return p.emailIncomplete;
  }
}

export default function ContactFormSection() {
  const dict = useDict();
  const t = dict.contact;
  const { locale, locales } = useLocale();
  // "1 minute" / "2 minutes": Intl.PluralRules for the page's language picks the form.
  const pluralRules = new Intl.PluralRules(locales.find((l) => l.segment === locale)?.lang ?? "en");
  const plural = (forms: { one: string; other: string }, n: number) =>
    pluralRules.select(n) === "one" ? forms.one : forms.other;
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [values, setValues] = useState<ContactValues>(EMPTY_VALUES);
  // Fields the person has left at least once (an unfinished email is only pointed out then).
  const [left, setLeft] = useState<Partial<Record<ContactField, boolean>>>({});
  // Set by a refused submit: from then on empty required fields show their message and red line.
  const [submitted, setSubmitted] = useState(false);
  const [serverFields, setServerFields] = useState<Partial<Record<ContactField, FieldProblem>>>({});
  // Bumped by each refused submit with two or more problems, so the summary takes focus again.
  const [summaryTurn, setSummaryTurn] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const setField = (field: ContactField, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setServerFields((f) => ({ ...f, [field]: undefined }));
  };
  const emailInput = useEmailInput((value) => setField("email", value));
  // Uncontrolled inputs: text typed before hydration (a slow phone) survives, which a controlled
  // input would reset. `values` follows every change for the live messages; submit reads the form.
  const readForm = (): ContactValues => {
    const data = formRef.current ? new FormData(formRef.current) : null;
    const get = (f: ContactField) => String(data?.get(f) ?? "");
    return {
      name: get("name"),
      email: get("email"),
      businessName: get("businessName"),
      topic: get("topic"),
      message: get("message"),
    };
  };
  const [submissions, setSubmissions] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  // When the form became fillable — the server rejects implausibly fast submits.
  const renderedAt = useRef<number>(0);

  // Hydrate from storage after mount so server and client markup match. Reading browser storage
  // once mounted is the external-system sync the rule allows: a lazy initial state would read it
  // during the server render too, and the markup would mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see above
    setSubmissions(readRecentSubmissions());
    // Anything typed before hydration, so the live messages start from what is on screen.
    setValues(readForm());
    renderedAt.current = Date.now();
  }, []);

  const lastSubmission = submissions.length ? Math.max(...submissions) : 0;
  const hitLimit = submissions.length >= MAX_SUBMISSIONS;

  // Tick down whichever block is active, so the UI re-enables on its own.
  useEffect(() => {
    if (!lastSubmission && !hitLimit) return;

    const tick = () => {
      const now = Date.now();
      const cooldownEnds = lastSubmission + COOLDOWN_MS;
      // When the cap is hit, the block lasts until the oldest entry ages out.
      const windowEnds = hitLimit ? Math.min(...submissions) + WINDOW_MS : 0;
      const until = Math.max(cooldownEnds, windowEnds);
      const remaining = Math.ceil((until - now) / 1000);

      if (remaining <= 0) {
        setSecondsLeft(0);
        // Re-read to drop entries that have aged out of the window.
        setSubmissions(readRecentSubmissions());
        return;
      }
      setSecondsLeft(remaining);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lastSubmission, hitLimit, submissions]);

  const isRateLimited = secondsLeft > 0;

  const limitMessage = () => {
    if (hitLimit) {
      const minutes = Math.ceil(secondsLeft / 60);
      return fmt(plural(t.wait.limit, minutes), { count: MAX_SUBMISSIONS, minutes });
    }
    return fmt(plural(t.wait.seconds, secondsLeft), { seconds: secondsLeft });
  };

  /** The API's refusal, in the page's language (src/lib/contactRules.ts's codes). */
  const apiError = (code: ContactErrorCode | undefined, retryAfter?: number): string => {
    switch (code) {
      case "unreadable":
        return t.errors.unreadable;
      case "too_large":
        return t.errors.tooLarge;
      case "fix_fields":
        return t.errors.fixFields;
      case "rate_limited": {
        const seconds = retryAfter ?? 60;
        if (seconds > 90) {
          const minutes = Math.ceil(seconds / 60);
          return fmt(plural(t.wait.server, minutes), { minutes });
        }
        return fmt(plural(t.wait.seconds, seconds), { seconds });
      }
      default:
        return fmt(t.errors.notSent, { email: siteConfig.contactEmail });
    }
  };

  /** The message a field shows now: as you type, once left, and everything after a refused submit. */
  const problemOf = (field: ContactField): string | null => {
    // The hook strips a non-English character as it is typed, so the value no longer holds it:
    // its `rejected` flag is what says one was refused.
    const problem =
      (field === "email" && emailInput.rejected ? ({ code: "emailAscii" } as const) : null) ??
      fieldProblem(
        field,
        values[field],
        submitted ? "submitted" : left[field] ? "left" : "typing",
      ) ??
      serverFields[field] ??
      null;
    return problem ? problemText(field, problem, t) : null;
  };

  const focusField = (field: ContactField) => {
    formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  // A refused submit with two or more problems: the summary takes focus once it is drawn.
  useEffect(() => {
    if (summaryTurn > 0) summaryRef.current?.focus();
  }, [summaryTurn]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isRateLimited) {
      setErrorMessage(limitMessage());
      setStatus("error");
      return;
    }

    // The live checks are a convenience; this is the form's own gate (and the API is the real one).
    const current = readForm();
    setValues(current);
    const problems = contactProblems(current);
    const failing = CONTACT_FIELDS.filter((f) => problems[f]);
    setSubmitted(true);
    if (failing.length > 0) {
      setStatus("idle");
      setErrorMessage("");
      if (failing.length > 1) setSummaryTurn((n) => n + 1);
      else {
        setSummaryTurn(0);
        focusField(failing[0]);
      }
      return;
    }
    setSummaryTurn(0);

    setStatus("sending");
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      ...Object.fromEntries(formData.entries()),
      renderedAt: renderedAt.current,
      // The page's language: the e-mail to the team names it.
      locale,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        // 429 carries its own retry guidance; 422 names each field to fix.
        setServerFields(data.fields ?? {});
        setErrorMessage(apiError(data.error, data.retryAfter));
        setStatus("error");
        return;
      }

      // Only count sends that actually succeeded.
      const next = withThisSubmission();
      recordSubmission(next);
      setSubmissions(next);
      setStatus("sent");
    } catch {
      setErrorMessage(t.errors.offline);
      setStatus("error");
    }
  }

  const summaryItems =
    summaryTurn > 0
      ? CONTACT_FIELDS.flatMap((f) => {
          const problem = problemOf(f);
          return problem ? [{ field: f, problem }] : [];
        })
      : [];

  /** One field's control wiring: id/name, limits, ARIA, the left-field hook and its look. */
  const controlProps = (field: ContactField) => {
    const problem = problemOf(field);
    return {
      id: field,
      name: field,
      maxLength: MAX_LENGTHS[field],
      "aria-required": REQUIRED.has(field) || undefined,
      "aria-invalid": problem ? true : undefined,
      "aria-describedby": problem ? `${field}-problem` : undefined,
      onBlur: () => setLeft((l) => ({ ...l, [field]: true })),
      className: cn(
        "w-full min-h-11 bg-[#fbf8f2] px-3 py-2.5 md:p-3 rounded-xl border text-sm transition-colors",
        "outline-hidden focus-visible:border-cta focus-visible:ring-2 focus-visible:ring-cta/40",
        problem ? "border-red-500" : "border-line",
      ),
    };
  };

  return (
    <AnimatedContent
      distance={100}
      direction="vertical"
      reverse={false}
      duration={0.8}
      ease="power3.out"
      initialOpacity={0}
      animateOpacity
      scale={1}
      threshold={0.1}
      delay={0}
    >
      <section className="max-w-[1000px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 pb-12 md:pb-20 mt-12 md:mt-20">
        {/* Left: Contact Form Card with Subtle Shadow */}
        <div className="min-w-0 lg:col-span-7 bg-white p-6 md:p-10 rounded-[20px] md:rounded-[32px] shadow-[0_4px_32px_rgba(0,0,0,0.03)] border border-gray-100">
          <h2 className="text-[20px] md:text-2xl font-extrabold text-ink-deep mb-2">
            {t.form.title}
          </h2>
          <p className="text-[13px] md:text-sm text-[#4A7280] mb-6 md:mb-8">
            {dict.shared.site.replyPromise}
          </p>

          {status === "sent" ? (
            <div className="flex flex-col items-start gap-3 py-8">
              <div className="w-12 h-12 rounded-full bg-[#D4EFE9] flex items-center justify-center">
                <Icon name="check_circle" className="w-6 h-6 text-teal-deep" />
              </div>
              <h3 className="text-lg font-extrabold text-ink-deep">{t.sent.title}</h3>
              <p className="text-sm text-[#4A7280]">{t.sent.body}</p>
              {isRateLimited ? (
                <p className="text-[13px] text-[#4A7280]">
                  {hitLimit ? limitMessage() : fmt(t.sent.againIn, { seconds: secondsLeft })}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setSubmitted(false);
                    setLeft({});
                    setValues(EMPTY_VALUES);
                  }}
                  className="inline-flex min-h-11 items-center text-sm font-bold text-teal-deep hover:underline"
                >
                  {t.sent.again}
                </button>
              )}
            </div>
          ) : (
            <form
              ref={formRef}
              className="space-y-4 md:space-y-5"
              onSubmit={handleSubmit}
              noValidate
            >
              {summaryItems.length > 1 && (
                <div
                  ref={summaryRef}
                  tabIndex={-1}
                  role="alert"
                  aria-labelledby="contact-summary-title"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 outline-hidden focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  <p id="contact-summary-title" className="text-sm font-bold text-red-700">
                    {t.problems.summary}
                  </p>
                  <ul className="mt-1">
                    {summaryItems.map(({ field, problem }) => (
                      <li key={field}>
                        <a
                          href={`#${field}`}
                          onClick={(e) => {
                            e.preventDefault();
                            focusField(field);
                          }}
                          className="inline-flex min-h-11 items-center text-sm text-red-700 underline"
                        >
                          {problem}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                <div className="min-w-0">
                  <FieldLabel field="name" />
                  <input
                    {...controlProps("name")}
                    required
                    autoComplete="name"
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder={t.form.placeholders.name}
                  />
                  <FieldProblem field="name" text={problemOf("name")} />
                </div>
                <div className="min-w-0">
                  <FieldLabel field="email" />
                  <input
                    {...controlProps("email")}
                    {...emailInput.props}
                    required
                    placeholder={t.form.placeholders.email}
                  />
                  <FieldProblem field="email" text={problemOf("email")} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                <div className="min-w-0">
                  <FieldLabel field="businessName" />
                  <input
                    {...controlProps("businessName")}
                    autoComplete="organization"
                    onChange={(e) => setField("businessName", e.target.value)}
                    placeholder={t.form.placeholders.businessName}
                  />
                  <FieldProblem field="businessName" text={problemOf("businessName")} />
                </div>

                <div className="min-w-0">
                  <FieldLabel field="topic" />
                  <select
                    {...controlProps("topic")}
                    required
                    defaultValue=""
                    onChange={(e) => setField("topic", e.target.value)}
                    className={cn(
                      controlProps("topic").className,
                      "appearance-none text-[#4A7280]",
                    )}
                  >
                    <option value="" disabled>
                      {t.form.placeholders.topicNone}
                    </option>
                    {/* The value is the topic's code; the label is the page's language's. */}
                    {TOPIC_CODES.map((code) => (
                      <option key={code} value={code}>
                        {t.form.topics[code]}
                      </option>
                    ))}
                  </select>
                  <FieldProblem field="topic" text={problemOf("topic")} />
                </div>
              </div>

              <div>
                <FieldLabel field="message" />
                <textarea
                  {...controlProps("message")}
                  required
                  onChange={(e) => setField("message", e.target.value)}
                  className={cn(controlProps("message").className, "resize-none md:p-4")}
                  rows={4}
                  placeholder={t.form.placeholders.message}
                />
                <FieldProblem field="message" text={problemOf("message")} />
              </div>

              {/* Honeypot — hidden from users, catches bots that fill every field */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute left-[-9999px] w-px h-px opacity-0"
              />

              {status === "error" && (
                <p
                  role="alert"
                  className="text-[13px] text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2"
                >
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4 pt-2">
                <p className="text-[13px] text-[#4A7280]">
                  {withLink(t.form.consent, (words) => (
                    <a
                      href={siteConfig.privacyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      // The Privacy Policy is English only.
                      hrefLang="en"
                      className="text-teal-deep underline"
                    >
                      {words}
                    </a>
                  ))}
                </p>
                <div className="flex flex-col items-stretch md:items-end gap-1.5">
                  <button
                    type="submit"
                    // Keep focus in the field on mouse-down: leaving it would show that field's
                    // message, push this button down, and the mouse-up would miss it - a lost click.
                    // The submit then shows every message anyway. Keyboard use is unaffected.
                    onMouseDown={(e) => e.preventDefault()}
                    disabled={status === "sending" || isRateLimited}
                    aria-describedby={isRateLimited ? "send-wait" : undefined}
                    className="min-h-11 bg-cta text-white px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-semibold text-sm hover:bg-cta-hover active:bg-cta-pressed transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "sending" ? t.form.sending : t.form.send}
                  </button>
                  {/* A gated button says why, beside it - not only in a tooltip. */}
                  {isRateLimited && (
                    <p id="send-wait" className="text-xs text-[#4A7280] md:text-right">
                      {limitMessage()}
                    </p>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="min-w-0 lg:col-span-5 space-y-3 md:space-y-4">
          <ContactCard
            icon={<Icon name="mail" className="w-4 md:w-5 h-4 md:h-5 text-teal-deep" />}
            title={t.cards.email.title}
            text={fmt(t.cards.email.body, { replyPromise: dict.shared.site.replyPromise })}
            href={`mailto:${siteConfig.contactEmail}`}
            linkText={`${siteConfig.contactEmail} →`}
          />
          <ContactCard
            icon={<Icon name="chat" className="w-4 md:w-5 h-4 md:h-5 text-teal-deep" />}
            title={t.cards.whatsapp.title}
            text={t.cards.whatsapp.body}
            href="https://wa.me/85260423884"
            external
            linkText={t.cards.whatsapp.link}
          />
          {/* Only once the Bookings page is published (siteConfig.bookingUrl). */}
          {siteConfig.bookingUrl && (
            <ContactCard
              icon={<Icon name="calendar_month" className="w-4 md:w-5 h-4 md:h-5 text-teal-deep" />}
              title={t.cards.booking.title}
              text={t.cards.booking.body}
              href={siteConfig.bookingUrl}
              external
              linkText={t.cards.booking.link}
            />
          )}
          <ContactCard
            icon={<Icon name="help" className="w-4 md:w-5 h-4 md:h-5 text-teal-deep" />}
            title={t.cards.help.title}
            text={t.cards.help.body}
            href="/resources/learning"
            linkText={t.cards.help.link}
          />
        </div>
      </section>
    </AnimatedContent>
  );
}

const EMPTY_VALUES: ContactValues = {
  name: "",
  email: "",
  businessName: "",
  topic: "",
  message: "",
};

/** A field's label: a red * for a required one, plus "(required)" for screen readers. */
function FieldLabel({ field }: { field: ContactField }) {
  const t = useDict().contact.form;
  return (
    <label htmlFor={field} className="block text-xs font-bold text-ink-deep mb-1.5">
      {t.labels[field]}
      {REQUIRED.has(field) && (
        <>
          <span className="text-red-500" aria-hidden>
            {" "}
            *
          </span>
          <span className="sr-only">{t.required}</span>
        </>
      )}
    </label>
  );
}

function FieldProblem({ field, text }: { field: ContactField; text: string | null }) {
  return text ? (
    <p id={`${field}-problem`} className="mt-1.5 text-xs text-red-600">
      {text}
    </p>
  ) : null;
}

function ContactCard({
  icon,
  title,
  text,
  href,
  external,
  linkText,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  href: string;
  external?: boolean;
  linkText: string;
}) {
  const { locale } = useLocale();
  return (
    <div className="bg-[#FAF6F0] p-4 md:p-6 rounded-[16px] md:rounded-[24px] border border-[#F2EFE8] hover:border-[#E8E1D5] transition-colors">
      <div className="flex items-start gap-3 md:gap-4">
        <div className="w-9 md:w-10 h-9 md:h-10 rounded-full bg-[#D4EFE9] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-ink-deep mb-1 text-[13px] md:text-sm">{title}</h3>
          <p className="text-xs text-[#4A7280] leading-relaxed md:leading-4 mb-1">{text}</p>
          <a
            // localizedHref leaves external addresses as they are.
            href={localizedHref(href, locale)}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex min-h-11 items-center text-xs font-bold text-teal-deep hover:underline break-all"
          >
            {linkText}
          </a>
        </div>
      </div>
    </div>
  );
}
