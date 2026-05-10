import "server-only";
import { z } from "zod";
import type { ComponentType } from "react";
import type { Locale } from "@/lib/i18n-config";

export const appSlugs = ["nra-billing"] as const;
export type AppSlug = (typeof appSlugs)[number];

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const AppFrontmatter = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  tagline: z.string().max(120),
  status: z.enum(["public", "internal", "archived"]),
  platforms: z.array(z.enum(["ios", "android", "web"])).min(1),
  storeLinks: z
    .object({
      appStore: z.string().url().optional(),
      playStore: z.string().url().optional(),
      web: z.string().url().optional(),
    })
    .optional(),
  techStack: z.array(z.string()),
  screenshots: z
    .array(z.object({ src: z.string(), alt: z.string().min(1) }))
    .default([]),
  privacy: z.object({
    contactEmail: z.string().email(),
    lastUpdated: dateString,
  }),
  terms: z.object({
    contactEmail: z.string().email(),
    lastUpdated: dateString,
    governingLaw: z.string(),
  }),
  publishedAt: dateString,
});

export type AppData = z.infer<typeof AppFrontmatter>;

export interface LoadedApp {
  data: AppData;
  Component: ComponentType;
}

export async function loadApp(
  slug: AppSlug,
  locale: Locale,
): Promise<LoadedApp> {
  const mod = await import(`@/../content/apps/${slug}.${locale}.mdx`);
  const data = AppFrontmatter.parse(mod.frontmatter);
  return { data, Component: mod.default };
}

export async function loadAllApps(locale: Locale): Promise<LoadedApp[]> {
  return Promise.all(appSlugs.map((slug) => loadApp(slug, locale)));
}

export async function loadAppPrivacy(
  slug: AppSlug,
  locale: Locale,
): Promise<{ Component: ComponentType }> {
  const mod = await import(
    `@/../content/apps/${slug}.privacy.${locale}.mdx`
  );
  return { Component: mod.default };
}

export async function loadAppTerms(
  slug: AppSlug,
  locale: Locale,
): Promise<{ Component: ComponentType }> {
  const mod = await import(`@/../content/apps/${slug}.terms.${locale}.mdx`);
  return { Component: mod.default };
}

export function isAppSlug(value: string): value is AppSlug {
  return (appSlugs as readonly string[]).includes(value);
}
