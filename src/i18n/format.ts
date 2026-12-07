/**
 * The two marks translated text carries (the translation workbook's rules, 2026-12-03):
 *
 * - `{name}`: a value the site fills in - a price, a number of seconds, the reply promise. Prices,
 *   days and limits come from shared config, never from translated text, so every language shows
 *   the same numbers.
 * - `[words]`: the words that become a link, wherever the language puts them (withLink.tsx).
 *
 * Plain TypeScript, no JSX: config modules import it, and so do scripts that Node runs directly
 * (scripts/crawl-check.mjs).
 */

/** `{name}` -> value. A name with no value is left as written, so a slip shows rather than hides. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  );
}

/**
 * fmt as separate pieces - text, value, text - for a component to render as separate text nodes.
 * Where English used to be written as JSX around a value ("for{" "}{price}"), rendering it the same
 * way keeps the browser's glyph layout exactly as it was. `spaceApart` names the values whose
 * preceding space was its own piece, as `{" "}` made it.
 */
export function fmtParts(
  template: string,
  vars: Record<string, string | number>,
  { spaceApart = [] }: { spaceApart?: string[] } = {},
): string[] {
  const parts: string[] = [];
  let last = 0;
  for (const m of template.matchAll(/\{(\w+)\}/g)) {
    if (!(m[1] in vars)) continue;
    let text = template.slice(last, m.index);
    if (spaceApart.includes(m[1]) && text.endsWith(" ")) {
      text = text.slice(0, -1);
      if (text) parts.push(text);
      parts.push(" ");
    } else if (text) parts.push(text);
    parts.push(String(vars[m[1]]));
    last = m.index + m[0].length;
  }
  if (last < template.length) parts.push(template.slice(last));
  return parts;
}
