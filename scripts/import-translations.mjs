// Builds a language's dictionary (src/content/<segment>/index.ts) from the translation workbook.
//
//   npm run i18n:import -- <workbook.xlsx> <segment>        e.g. ~/Downloads/review.xlsx zh-hk
//
// The workbook (one sheet per page plus Shared) has, per row: the English on the site today, the
// draft translation, the reviewer's wording (used when filled in, else the draft), where it
// appears and an ID. This script never edits the workbook and never edits English.
//
// How a row finds its place: every string in the English dictionary (src/content/en) is rendered
// with sample values for its {marks} and matched to the row whose English says the same. So the
// row order and IDs may change; the English may not drift. A translation's prices, days and plan
// names are turned back into {marks}, so every language shows the numbers from shared config.
//
// It refuses to write when any English string has no row, a row has two different translations
// for the same English, or a check fails (marks, [links], numbers, words kept in English, cookie
// category names, highlighted words). Fix the workbook - or the English - and run it again; never
// edit the generated file by hand.
//
// No dependency: .xlsx is a zip of XML, read with node:zlib.

import { registerHooks } from "node:module";
import { inflateRawSync } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "..");
const [workbookPath, segment] = process.argv.slice(2);
if (!workbookPath || !segment) {
  console.error("usage: npm run i18n:import -- <workbook.xlsx> <segment>");
  process.exit(2);
}

// ---------------------------------------------------------------------------------------------
// The workbook

function unzip(file) {
  const buf = fs.readFileSync(file);
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error(`${file} is not a zip (.xlsx) file`);
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    files[name] = () => (method === 8 ? inflateRawSync(raw) : raw).toString("utf8");
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

const unxml = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
const textOf = (xml) =>
  [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => unxml(m[1])).join("");
const colOf = (ref) =>
  [...ref.match(/^[A-Z]+/)[0]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

function readWorkbook(file) {
  const z = unzip(file);
  const shared = z["xl/sharedStrings.xml"]
    ? [...z["xl/sharedStrings.xml"]().matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]))
    : [];
  const rels = Object.fromEntries(
    [
      ...z["xl/_rels/workbook.xml.rels"]().matchAll(
        /<Relationship\s[^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g,
      ),
    ].map((m) => [m[1], m[2].replace(/^\//, "")]),
  );
  const sheets = {};
  for (const m of z["xl/workbook.xml"]().matchAll(
    /<sheet\s[^>]*?name="([^"]+)"[^>]*?r:id="([^"]+)"/g,
  )) {
    const target = rels[m[2]].startsWith("xl/") ? rels[m[2]] : `xl/${rels[m[2]]}`;
    const rows = [];
    for (const row of z[target]().matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = [];
      for (const c of row[1].matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = /r="([A-Z]+)\d+"/.exec(c[1])[1];
        const type = /t="(\w+)"/.exec(c[1])?.[1];
        const v = /<v>([\s\S]*?)<\/v>/.exec(c[2] ?? "")?.[1];
        cells[colOf(ref)] =
          type === "s"
            ? shared[Number(v)]
            : type === "inlineStr"
              ? textOf(c[2])
              : v != null
                ? unxml(v)
                : null;
      }
      rows.push(cells);
    }
    sheets[unxml(m[1])] = rows;
  }
  return sheets;
}

const SECTION_SHEET = {
  shared: "Shared",
  home: "Home",
  pricing: "Pricing",
  learning: "Learning",
  xero: "Xero",
  faq: "FAQ",
  contact: "Contact",
};

const rows = [];
for (const [sheet, table] of Object.entries(readWorkbook(workbookPath))) {
  const header = (table[0] ?? []).map((h) => String(h ?? ""));
  const col = (re) => header.findIndex((h) => re.test(h));
  const [en, draft, reviewer, id, where] = [
    col(/^English/),
    col(/draft/i),
    col(/^REVIEWER: your wording/),
    col(/^ID$/),
    col(/^Where/),
  ];
  if (en < 0 || draft < 0 || id < 0) continue; // the Read me, Glossary and notes sheets
  for (const r of table.slice(1)) {
    if (!r[en]) continue;
    const text = String(r[reviewer] ?? "").trim() || String(r[draft] ?? "").trim();
    rows.push({ sheet, id: r[id], where: r[where], en: String(r[en]), text, used: false });
  }
}

// ---------------------------------------------------------------------------------------------
// The English dictionary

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
const { default: english } = await import(
  pathToFileURL(path.join(ROOT, "src/content/en/index.ts")).href
);

// What each {mark} reads as in the workbook's English column.
const SAMPLE = {
  pettyCash: "Petty Cash",
  paymentRequest: "Payment Request",
  superMinty: "Super Minty",
  plan: "Petty Cash",
  price: "HKD 280",
  superPrice: "HKD 400",
  extra: "HKD 120",
  pricePerMonth: "HKD 280/mo",
  superPricePerMonth: "HKD 400/mo",
  days: "30",
  email: "hello@dailyminty.com",
  replyPromise: "{reply promise}",
  title: "{video title}",
  seconds: "{seconds}",
  minutes: "{minutes}",
  count: "{count}",
  field: "{field}",
  max: "{max}",
};
// Turned back into marks in a translation, longest first (only in strings whose English has marks).
const REVERSE = [
  ["HKD 400", "superPrice"],
  ["HKD 280", "price"],
  ["HKD 120", "extra"],
  ["Payment Request", "paymentRequest"],
  ["Super Minty", "superMinty"],
  ["Petty Cash", "pettyCash"],
  ["hello@dailyminty.com", "email"],
  ["{reply promise}", "replyPromise"],
  ["{video title}", "title"],
];

const norm = (s) =>
  s.replace(/ /g, " ").replace(/[’‘]/g, "'").replace(/\n/g, " / ").replace(/\s+/g, " ").trim();
const render = (s) => s.replace(/\{(\w+)\}/g, (w, k) => SAMPLE[k] ?? w);

// Strings that are the same in every language: names, and the form's examples.
const KEEP = new Set(["Daily Minty", "Minty", "minty", "you@business.com", "Q."]);

// Where one English string is translated two ways, the row for each place (dictionary path -> ID).
const ROW_FOR = {
  "xero.mapping.rows.2.left": "XR-025", // Chart of Accounts, Minty's side
  "xero.mapping.rows.2.right": "XR-026", // Chart of Accounts, Xero's side
  "contact.form.labels.name": "CT-021", // the field's label
  "contact.problems.subjects.name": "CT-056", // the field's name inside an error sentence
};

const index = new Map();
for (const row of rows) {
  const key = norm(row.en);
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(row);
}

const problems = [];
const warnings = [];

function find(enText, section, where) {
  if (where && ROW_FOR[where]) return rows.find((r) => r.id === ROW_FOR[where]) ?? null;
  const found = index.get(norm(render(enText)));
  if (!found) return null;
  const texts = new Set(found.map((r) => r.text));
  if (texts.size === 1) return found[0];
  const own = found.filter((r) => r.sheet === SECTION_SHEET[section]);
  if (new Set(own.map((r) => r.text)).size === 1) return own[0];
  problems.push(
    `"${enText}" has ${texts.size} different translations: ${found.map((r) => r.id).join(", ")}`,
  );
  return found[0];
}

function toMarks(text, enText) {
  if (!/\{\w+\}/.test(enText)) return text;
  let out = text;
  const own = [...enText.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
  // The English's own marks first (their sample values), then the shared values.
  const pairs = [...own.map((k) => [SAMPLE[k], k]), ...REVERSE]
    .filter(([v]) => (v && !/^\{/.test(v)) || ["{reply promise}", "{video title}"].includes(v))
    .sort((a, b) => b[0].length - a[0].length);
  for (const [value, mark] of pairs) out = out.split(value).join(`{${mark}}`);
  if (own.includes("days")) out = out.replace(/\b30\b/g, "{days}");
  return out;
}

const keepSpaces = (enText, text) =>
  enText.match(/^\s*/)[0] + text.trim() + enText.match(/\s*$/)[0];

function translate(value, keyPath) {
  const section = keyPath[0];
  const where = keyPath.join(".");
  if (typeof value === "string") {
    if (value === "" || KEEP.has(value)) return value;
    const row = find(value, section, where);
    if (!row) {
      problems.push(`no row for ${where}: "${value.slice(0, 80)}"`);
      return value;
    }
    row.used = true;
    let text = toMarks(row.text, value);
    if (value.includes("\n")) text = text.replace(/\s*\/\s*/g, "\n");
    return keepSpaces(value, text);
  }
  if (Array.isArray(value)) {
    // A list the workbook keeps on one row, joined by ";" (keywords, highlighted words).
    // Names in it (KEEP) are not on the row; they follow the translated words.
    const words = value.filter((v) => !KEEP.has(v));
    const names = value.filter((v) => KEEP.has(v));
    if (value.every((v) => typeof v === "string") && !words.some((v) => index.has(norm(v)))) {
      const row = find(words.join("; "), section);
      if (row) {
        row.used = true;
        return [...row.text.split(/\s*[;；]\s*/).filter(Boolean), ...names];
      }
    }
    return value.map((v, i) => translate(v, [...keyPath, i]));
  }
  if (value && typeof value === "object") {
    // A plural pair: the workbook has the plural sentence; a language without plurals uses it
    // for both.
    if ("one" in value && "other" in value && Object.keys(value).length === 2) {
      const other = translate(value.other, [...keyPath, "other"]);
      const oneRow = find(value.one, section);
      if (oneRow) oneRow.used = true;
      return { one: oneRow ? toMarks(oneRow.text, value.one) : other, other };
    }
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, k === "type" ? v : translate(v, [...keyPath, k])]),
    );
  }
  return value;
}

const out = Object.fromEntries(Object.entries(english).map(([k, v]) => [k, translate(v, [k])]));

// ---------------------------------------------------------------------------------------------
// Checks

const PRICING_MARKS = [
  "pettyCash",
  "paymentRequest",
  "superMinty",
  "price",
  "superPrice",
  "extra",
  "days",
];

const KEPT_IN_ENGLISH = [
  "Minty",
  "Xero",
  "Petty Cash",
  "Payment Request",
  "Super Minty",
  "YouTube",
  "WhatsApp",
  "Save & Exit",
  "Save & Next",
  "Continue Daily Closing",
  "Edit report",
  "Edit expense",
  "Publish",
  "Manage Connected Apps",
  "Connect to Xero",
  "Disconnect",
  "CASHIER",
  "SHOP MANAGER",
  "ACCOUNTANT",
  "ADMIN",
];

function walk(en, tr, keyPath) {
  if (typeof en === "string") {
    if (typeof tr !== "string") return problems.push(`${keyPath.join(".")}: not text`);
    const where = keyPath.join(".");
    // A translation may use only marks the page fills in: the English's own, and on the pricing
    // page every price and plan name (src/config/pricing.ts). Dropping one is worth a look.
    const marks = (s) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
    const allowed = new Set([...marks(en), ...(keyPath[0] === "pricing" ? PRICING_MARKS : [])]);
    for (const m of marks(tr))
      if (!allowed.has(m)) problems.push(`${where}: {${m}} is not filled in here`);
    for (const m of marks(en))
      if (
        !marks(tr).has(m) &&
        !(m.endsWith("PerMonth") && marks(tr).has(m.replace("PerMonth", "")))
      )
        warnings.push(`${where}: {${m}} (${SAMPLE[m]}) is not in the translation`);
    if ((en.match(/\[/g) ?? []).length !== (tr.match(/\[/g) ?? []).length)
      problems.push(`${where}: the [link] is missing in the translation`);
    for (const n of render(en).match(/\d+(?:[.,]\d+)?/g) ?? [])
      if (
        !render(tr).includes(n) &&
        !/\{(price|superPrice|extra|days|pricePerMonth|superPricePerMonth)\}/.test(tr)
      )
        warnings.push(`${where}: the number ${n} is not in the translation`);
    for (const term of KEPT_IN_ENGLISH) {
      const escaped = term.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
      const re = new RegExp("\\b" + escaped + "\\b");
      if (re.test(render(en)) && !render(tr).includes(term))
        warnings.push(`${where}: "${term}" is not kept in English`);
    }
    return;
  }
  if (Array.isArray(en)) return en.forEach((v, i) => walk(v, tr?.[i], [...keyPath, i]));
  if (en && typeof en === "object")
    for (const k of Object.keys(en)) if (k !== "type") walk(en[k], tr?.[k], [...keyPath, k]);
}
walk(english, out, []);

// Cookie consent: the category names stay the Cookie Policy's (a translation beside them is fine).
for (const k of ["necessary", "functional", "analytics", "marketing"]) {
  const name = english.shared.consent[k];
  if (!out.shared.consent[k].includes(name))
    problems.push(
      `shared.consent.${k}: "${out.shared.consent[k]}" drops the Cookie Policy's name "${name}"`,
    );
}
// The landing heading's coloured words must be words of the heading.
for (const word of out.home.problem.highlights)
  if (!out.home.problem.headline.includes(word))
    problems.push(
      `home.problem.highlights: "${word}" is not in the heading "${out.home.problem.headline}"`,
    );

const unused = rows.filter((r) => !r.used);

// ---------------------------------------------------------------------------------------------
// Report, and write

console.log(`${rows.length} workbook rows, ${rows.length - unused.length} used.`);
for (const r of unused) console.log(`  not used: ${r.id} (${r.where}): "${r.en.slice(0, 70)}"`);
for (const w of warnings) console.log(`  check: ${w}`);
if (problems.length) {
  for (const p of problems) console.error(`  PROBLEM: ${p}`);
  console.error(`\n${problems.length} problem(s): nothing written.`);
  process.exit(1);
}

const file = path.join(ROOT, "src/content", segment, "index.ts");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(
  file,
  `// GENERATED by scripts/import-translations.mjs from ${path.basename(workbookPath)} - do not edit by hand.
// Change the workbook (or the English in src/content/en) and run it again:
//   npm run i18n:import -- <workbook.xlsx> ${segment}
import type { Dictionary } from "../types";

const dictionary: Dictionary = ${JSON.stringify(out, null, 2)};

export default dictionary;
`,
);
console.log(`\nwrote ${path.relative(ROOT, file)}`);
