import type en from "./en";

/**
 * Every language's text has exactly the English shape: a missing or extra key is a type error,
 * and `next build` type-checks, so a translation cannot silently fall back to English.
 */
export type Dictionary = typeof en;
