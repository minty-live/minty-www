import { siteConfig } from "./site";
import type { Dictionary } from "@/content/types";

/** A navbar label: a key of the dictionary's shared.nav (the text is in src/content/<lang>/shared.ts). */
export type NavLabel = keyof Dictionary["shared"]["nav"];

export interface NavChild {
  label: NavLabel;
  href: string;
  enabled: boolean;
}
export interface NavLink {
  key: string;
  label: NavLabel;
  href: string;
  enabled: boolean;
  variant?: "text" | "primary" | "dark";
  external?: boolean;
  children?: NavChild[];
}

export const navLinks: NavLink[] = [
  { key: "home", label: "home", href: "/", variant: "text", enabled: true },
  { key: "pricing", label: "pricing", href: "/pricing", variant: "text", enabled: true },
  {
    key: "resources",
    label: "resources",
    href: "#",
    variant: "text",
    enabled: true,
    children: [
      { label: "learning", href: "/resources/learning", enabled: true },
      { label: "faq", href: "/resources/faq", enabled: true },
      { label: "contact", href: "/resources/contact", enabled: true },
    ],
  },
  {
    key: "get-started",
    label: "joinWaitlist",
    href: siteConfig.waitlistUrl,
    variant: "primary",
    external: true,
    enabled: true,
  },
  {
    key: "login",
    label: "logIn",
    href: siteConfig.loginUrl,
    variant: "dark",
    external: true,
    enabled: true,
  },
];
