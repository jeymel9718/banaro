import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n-config";
import { appSlugs } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    entries.push({
      url: `${SITE_URL}/${locale}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    });
    entries.push({
      url: `${SITE_URL}/${locale}/apps`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
    for (const slug of appSlugs) {
      entries.push({
        url: `${SITE_URL}/${locale}/apps/${slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
      entries.push({
        url: `${SITE_URL}/${locale}/apps/${slug}/privacy`,
        lastModified: now,
        changeFrequency: "yearly",
        priority: 0.5,
      });
      entries.push({
        url: `${SITE_URL}/${locale}/apps/${slug}/terms`,
        lastModified: now,
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
