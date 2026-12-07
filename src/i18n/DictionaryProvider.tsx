"use client";

import { createContext, useContext, useMemo } from "react";
import type { Dictionary } from "@/content/types";

type Sections = Partial<Dictionary>;

const DictionaryContext = createContext<Sections>({});

/**
 * The page's text for client components, a section at a time: RootDocument provides `shared`
 * (navbar, footer, cookie consent, video players) and a page adds the sections its own client
 * components read (`<DictionaryProvider value={{ faq: t.faq }}>`). Only that language, and only
 * those sections, travel to the browser - the whole dictionary would add ~11 kB (gzip) to every
 * page.
 */
export default function DictionaryProvider({
  value,
  children,
}: {
  value: Sections;
  children: React.ReactNode;
}) {
  const parent = useContext(DictionaryContext);
  const merged = useMemo(() => ({ ...parent, ...value }), [parent, value]);
  return <DictionaryContext.Provider value={merged}>{children}</DictionaryContext.Provider>;
}

/**
 * The page's text. Reading a section the page did not provide throws, naming it, rather than
 * rendering nothing: a page that forgets one fails its first render (and e2e/pages.spec.ts).
 */
export function useDict(): Dictionary {
  const sections = useContext(DictionaryContext);
  return useMemo(
    () =>
      new Proxy(sections, {
        get(target, key) {
          if (typeof key !== "string") return undefined;
          if (!(key in target)) {
            throw new Error(
              `useDict: the "${key}" text is not provided on this page. Add it to the page's <DictionaryProvider>.`,
            );
          }
          return target[key as keyof Sections];
        },
      }) as Dictionary,
    [sections],
  );
}
