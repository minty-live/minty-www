import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { LEGAL_CENTRE, getPublishedLegalDocuments } from "@/config/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${siteConfig.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    {
      url: `${siteConfig.url}/pricing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/resources/learning`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/resources/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/resources/xero-integration`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/resources/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // The Legal centre and its documents (2026-12-01): text read from minty-web, shown here.
    ...[LEGAL_CENTRE.path, ...getPublishedLegalDocuments().map((d) => d.path)].map((path) => ({
      url: `${siteConfig.url}${path}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
