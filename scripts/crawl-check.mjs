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
// The expected text is read from the same dictionary and builders the pages render from
// (src/content/en, src/config/*.ts), so it cannot drift from the site. Node 24 strips the TypeScript types itself; the resolve hook below
// only supplies what Next's bundler normally does: the `@/` alias and extensionless imports.
//
// <script> and <style> are removed before matching: the RSC payload and the JSON-LD both carry the
// same words, and neither is page text. Inline `visibility: hidden` and the `hidden` attribute are
// NOT removed - the words are in the document, which is what a crawler indexes (docs/features/site.md).
//
// Exit code 1 when anything is missing, so CI (.github/workflows/crawl-check.yml) fails.

import { registerHooks } from "node:module";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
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
});

const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
// The English text (src/content/en), through the same builders the pages use.
const { default: en } = await load("src/content/en/index.ts");
const { faqItems } = await load("src/config/faq.ts");
const { getStartedContent: buildGetStarted } = await load("src/config/get-started.ts");
const landingFaq = faqItems(en);
const getStartedContent = buildGetStarted(en);
const { siteConfig } = await load("src/config/site.ts");
const { default: sitemap } = await load("src/app/sitemap.ts");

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

const { faqBox } = getStartedContent.faqSection;
const { xeroGuide } = getStartedContent;

/**
 * path -> { check name -> expected items }. An item is a string, or an array of strings that must
 * ALL be found (a FAQ answer's pieces: the roles table puts its ticks between row names, so the
 * pieces are not one run of text). Pages not listed are checked for an <h1> only.
 */
const EXPECTED = {
  "/resources/faq": {
    "FAQ questions": landingFaq.map((item) => item.question),
    "FAQ answers": landingFaq.map((item) => answerPieces(item.body)),
  },
  "/resources/xero-integration": {
    "FAQ questions": faqBox.items.map((item) => item.question),
    "FAQ answers": faqBox.items.map((item) => item.answer),
    "Xero guide steps": xeroGuide.items.flatMap((item) => item.answer),
  },
};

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

const paths = sitemap().map((entry) => entry.url.replace(siteConfig.url, "") || "/");
const totals = {};
let failed = false;

try {
  for (const pagePath of paths) {
    const res = await fetch(server.base + pagePath, { headers: { "user-agent": "crawl-check" } });
    const html = withoutScripts(await res.text());
    const body = squash(textOf(html));

    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
      .map((m) => textOf(m[1]).replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const h1ok = res.status === 200 && h1s.length === 1;
    if (!h1ok) failed = true;

    console.log(`\n${pagePath}  [${res.status}]`);
    console.log(
      `  ${h1ok ? "ok  " : "FAIL"} <h1>: ${h1s.length ? h1s.map((h) => `"${h}"`).join(", ") : "none"}`,
    );

    for (const [name, wanted] of Object.entries(EXPECTED[pagePath] ?? {})) {
      const has = (text) => body.includes(squash(decode(text)));
      const missing = wanted.filter((item) => ![item].flat().every(has));
      const found = wanted.length - missing.length;
      totals[name] = totals[name] ?? { found: 0, of: 0 };
      totals[name].found += found;
      totals[name].of += wanted.length;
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
