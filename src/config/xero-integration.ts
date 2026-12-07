import type { Dictionary } from "@/content/types";

// The mapping's arrows and colours, row by row; the words are the dictionary's xero.mapping.rows.
const MAPPING_STYLE: Pick<MappingRow, "direction" | "tone">[] = [
  { direction: "right", tone: "blue" },
  { direction: "right", tone: "blue" },
  { direction: "left", tone: "red" },
  { direction: "left", tone: "red" },
  { direction: "right", tone: "green" },
  { direction: "right", tone: "green" },
  { direction: "right", tone: "green" },
  { direction: "right", tone: "green" },
];

/** /resources/xero-integration's hero and mapping in one language. */
export function xeroIntegrationContent(t: Dictionary) {
  const x = t.xero;
  return {
    hero: {
      eyebrow: x.hero.eyebrow,
      // Split so "Xero" can take the Xero blue and the rest the dark ink.
      titleAccent: "Xero",
      titleRest: x.hero.titleRest,
      subtitle: x.hero.subtitle,
    },
    mapping: {
      title: x.mapping.title,
      // The two columns' logos' names, not translated.
      leftLabel: "Minty",
      rightLabel: "xero",
      rows: x.mapping.rows.map((row, i): MappingRow => ({ ...row, ...MAPPING_STYLE[i] })),
    },
  };
}

export type MappingTone = "blue" | "red" | "green";
export type MappingDirection = "right" | "left";

export interface MappingRow {
  left: string;
  right: string;
  direction: MappingDirection;
  tone: MappingTone;
}
