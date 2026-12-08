// What a crawler that runs no JavaScript receives (GPTBot, OAI-SearchBot, ClaudeBot,
// PerplexityBot, and Google's first pass): fetch each page with a plain HTTP request and check that
// the words the page exists to carry are in the raw HTML.
//
//   npm run build && npm run crawl:check            starts `next start` itself, then stops it
//   CRAWL_BASE_URL=http://localhost:3000 npm run crawl:check     against a server already running
//
// It must read a PRODUCTION build. `next dev` renders every request on demand, so a page that a
// static build leaves as an empty Suspense fallback looks complete there - which is why this is a
// script and not a Playwright spec (playwright.config.ts starts `next dev`).
//
// Every page in the sitemap, so every published language (2026-12-07). Each page must have:
// one <h1>; <html lang> = its language; one canonical, itself; hreflang for every published
// language plus x-default (none on the English-only Legal centre); its FAQ and Xero guide text
// in its own language; and, on a non-English FAQ, none of the English answers.
//
// The expected text is read from the same dictionaries and builders the pages render from
// (src/content/<lang>, src/config/*.ts), so it cannot drift from the site. Node 24 strips the
// TypeScript types itself; the resolve hook below only supplies what Next's bundler normally
// does: the `@/` alias and extensionless imports.
//
// <script> and <style> are removed before matching: the RSC payload and the JSON-LD both carry the
// same words, and neither is page text. Inline `visibility: hidden` and the `hidden` attribute are
// NOT removed - the words are in the document, which is what a crawler indexes (docs/features/site.md).
//
// Exit code 1 when anything is missing, so CI (.github/workflows/crawl-check.yml) fails.

import { registerHooks, stripTypeScriptTypes } from "node:module";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = pathToFileURL(path.join(ROOT, "src") + path.sep).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    const spec = specifier.startsWith("@/") ? SRC + specifier.slice(2) : specifier;
    try {
      return nextResolve(spec, context);
    } catch (error) {
      if (spec.startsWith(".") || spec.startsWith("file:"))
        return nextResolve(`${spec}.ts`, context);
      throw error;
    }
  },
  // Node strips types only outside node_modules; @minty/shared ships .ts source (the English FAQ,
  // `@minty/shared/faq`), so its files are stripped here, as Next's transpilePackages does.
  load(url, context, nextLoad) {
    if (url.includes("/node_modules/@minty/shared/") && url.endsWith(".ts")) {
      const source = stripTypeScriptTypes(readFileSync(new URL(url), "utf8"));
      return { format: "module", source, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
// Every published language's text (src/content/<segment>), through the same builders the pages
// use, and the same language list and hreflang the pages are built from.
const { faqItems } = await load("src/config/faq.ts");
const { getStartedContent: buildGetStarted } = await load("src/config/get-started.ts");
const { siteConfig } = await load("src/config/site.ts");
const { default: sitemap } = await load("src/app/sitemap.ts");
const { DEFAULT_LOCALE, publishedLocales } = await load("src/i18n/locales.ts");
const { languageAlternates, localeUrl } = await load("src/i18n/alternates.ts");
const LOCALES = publishedLocales();
const dictionaries = Object.fromEntries(
  await Promise.all(
    LOCALES.map(async (l) => [
      l.segment,
      (await load(`src/content/${l.segment}/index.ts`)).default,
    ]),
  ),
);

// ---------------------------------------------------------------------------------------------
// What each page must carry

// A whole answer, not only its first sentence (the work order's minimum): many answers open with
// "Yes." or "No.", which would be found anywhere on the page.

/** Every piece of text a FAQ answer shows: paragraphs, list items, table row names. */
function answerPieces(blocks) {
  return blocks.flatMap((block) => {
    switch (block.type) {
      case "p":
      case "p-strong":
        return [block.text];
      case "ul":
        return block.items.map((it) => (typeof it === "string" ? it : `${it.strong} ${it.text}`));
      case "ol":
        return block.items;
      case "permissions-table":
        return block.permissions.map((row) => row.name);
    }
    throw new Error(`crawl-check: unknown FAQ block type "${block.type}"`);
  });
}

/**
 * A language's path -> { check name -> expected items }. An item is a string, or an array of
 * strings that must ALL be found (a FAQ answer's pieces: the roles table puts its ticks between
 * row names, so the pieces are not one run of text). Pages not listed are checked for an <h1>
 * and their language signals only.
 */
function expectedFor(t, isEnglish) {
  // English is @minty/shared/faq, another language its dictionary (src/config/faq.ts)
  const faq = faqItems(t, isEnglish);
  const { faqSection, xeroGuide } = buildGetStarted(t);
  return {
    "/resources/faq": {
      "FAQ questions": faq.map((item) => item.question),
      "FAQ answers": faq.map((item) => answerPieces(item.body)),
    },
    "/resources/xero-integration": {
      "FAQ questions": faqSection.faqBox.items.map((item) => item.question),
      "FAQ answers": faqSection.faqBox.items.map((item) => item.answer),
      "Xero guide steps": xeroGuide.items.flatMap((item) => item.answer),
    },
  };
}
const EXPECTED = Object.fromEntries(
  LOCALES.map((l) => [
    l.segment,
    expectedFor(dictionaries[l.segment], l.segment === DEFAULT_LOCALE),
  ]),
);

// On a page in another language no English answer may be left: three English answers' openings
// (long enough to be unmistakable) must not be in its HTML.
const ENGLISH_OPENINGS = faqItems(dictionaries[DEFAULT_LOCALE], true)
  .filter((item) => item.body[0]?.type === "p" && item.body[0].text.length > 60)
  .slice(0, 3)
  .map((item) => item.body[0].text.slice(0, 60));

// ---------------------------------------------------------------------------------------------
// Reading the HTML

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n =
        code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return String.fromCodePoint(n);
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** The document minus everything a reader never sees as text. */
function withoutScripts(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "");
}

function textOf(html) {
  return decode(html.replace(/<[^>]+>/g, " "));
}

// Whitespace is dropped on both sides before comparing: React's markup puts tags (and so
// spaces) inside sentences - "Q. " before a question, a <span> round every "Xero" - and the
// config's sentences have none of that.
const squash = (text) => text.replace(/\s+/g, "");

// ---------------------------------------------------------------------------------------------
// The server

async function waitFor(url, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`crawl-check: ${url} did not answer within ${ms / 1000}s`);
}

async function startServer() {
  if (!existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    console.error("crawl-check: no production build. Run `npm run build` first.");
    process.exit(2);
  }
  const port = process.env.CRAWL_PORT || "3100";
  const next = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [next, "start", "-p", port], {
    cwd: ROOT,
    stdio: ["ignore", "ignore", "inherit"],
  });
  const base = `http://localhost:${port}`;
  await waitFor(base, 60_000);
  return { base, stop: () => child.kill() };
}

// ---------------------------------------------------------------------------------------------
// The check

const external = process.env.CRAWL_BASE_URL?.replace(/\/$/, "");
const server = external ? { base: external, stop: () => {} } : await startServer();

/** A sitemap address -> its language, its path without the language, and whether it has others. */
function pageOf(url) {
  const address = url.replace(siteConfig.url, "") || "/";
  const first = address.split("/")[1];
  const other = LOCALES.find((l) => l.segment !== DEFAULT_LOCALE && l.segment === first);
  const locale = other ?? LOCALES.find((l) => l.segment === DEFAULT_LOCALE);
  const pagePath = other ? address.slice(first.length + 1) || "/" : address;
  // The sitemap lists alternates for exactly the pages that exist in every language.
  return { address, locale, pagePath };
}

/** <link> tags as attribute maps (React writes hrefLang; HTML does not care about case). */
function links(html, rel) {
  return [...html.matchAll(/<link\b([^>]*)>/gi)]
    .map((m) =>
      Object.fromEntries(
        [...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1].toLowerCase(), decode(a[2])]),
      ),
    )
    .filter((a) => a.rel === rel);
}

const entries = sitemap().map((entry) => ({ ...pageOf(entry.url), localized: !!entry.alternates }));
const totals = {};
let failed = false;
const report = (ok, label) => {
  if (!ok) failed = true;
  console.log(`  ${ok ? "ok  " : "FAIL"} ${label}`);
};

try {
  for (const { address, locale, pagePath, localized } of entries) {
    const res = await fetch(server.base + address, { headers: { "user-agent": "crawl-check" } });
    const raw = await res.text();
    const head = raw.slice(0, raw.indexOf("</head>"));
    const html = withoutScripts(raw);
    const body = squash(textOf(html));

    console.log(`\n${address}  [${res.status}]`);

    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
      .map((m) => textOf(m[1]).replace(/\s+/g, " ").trim())
      .filter(Boolean);
    report(
      res.status === 200 && h1s.length === 1,
      `<h1>: ${h1s.length ? h1s.map((h) => `"${h}"`).join(", ") : "none"}`,
    );

    // The page's language, its own address, and (where it has them) its other languages.
    const lang = /<html\b[^>]*\blang="([^"]*)"/i.exec(raw)?.[1];
    report(lang === locale.lang, `<html lang="${lang}">, expected "${locale.lang}"`);

    const canonicals = links(head, "canonical").map((l) => l.href);
    const own = localeUrl(pagePath, locale.segment);
    report(
      canonicals.length === 1 && canonicals[0] === own,
      `one canonical, itself: ${canonicals.join(", ") || "none"}`,
    );

    const hreflang = Object.fromEntries(
      links(head, "alternate")
        .filter((l) => l.hreflang)
        .map((l) => [l.hreflang, l.href]),
    );
    const wantedLangs = localized ? languageAlternates(pagePath) : {};
    const same =
      JSON.stringify(Object.entries(hreflang).sort()) ===
      JSON.stringify(Object.entries(wantedLangs).sort());
    report(
      same,
      localized
        ? `hreflang: ${Object.keys(hreflang).join(", ") || "none"} (every language and x-default, the same on each copy)`
        : `no hreflang (English only): ${Object.keys(hreflang).join(", ") || "none"}`,
    );

    if (locale.segment !== DEFAULT_LOCALE && pagePath === "/resources/faq") {
      const leaked = ENGLISH_OPENINGS.filter((text) => body.includes(squash(text)));
      report(
        leaked.length === 0,
        `no English answer: ${leaked.length} of ${ENGLISH_OPENINGS.length} found`,
      );
    }

    for (const [name, wanted] of Object.entries(EXPECTED[locale.segment][pagePath] ?? {})) {
      const has = (text) => body.includes(squash(decode(text)));
      const missing = wanted.filter((item) => ![item].flat().every(has));
      const found = wanted.length - missing.length;
      const key = `${name} (${locale.segment})`;
      totals[key] = totals[key] ?? { found: 0, of: 0 };
      totals[key].found += found;
      totals[key].of += wanted.length;
      if (missing.length) failed = true;
      console.log(`  ${missing.length ? "FAIL" : "ok  "} ${name}: ${found}/${wanted.length}`);
      for (const item of missing.slice(0, 3)) {
        const text = [item].flat().find((piece) => !has(piece));
        console.log(`         missing: "${text.slice(0, 70)}..."`);
      }
      if (missing.length > 3) console.log(`         ... and ${missing.length - 3} more`);
    }
  }
} finally {
  server.stop();
}

console.log("\nTotals");
for (const [name, { found, of }] of Object.entries(totals)) {
  console.log(`  ${name}: ${found}/${of} (${Math.round((found / of) * 100)}%)`);
}
console.log(failed ? "\ncrawl-check: FAILED" : "\ncrawl-check: passed");
process.exit(failed ? 1 : 0);
