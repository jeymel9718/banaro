import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale, locales, type Locale } from "@/lib/i18n-config";
import { appSlugs, isAppSlug, loadApp, loadAppTerms } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    appSlugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/apps/[slug]/terms">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || !isAppSlug(slug)) return {};
  const { data } = await loadApp(slug, locale);
  const dict = await getDictionary(locale);
  return {
    title: `${dict.legal.terms_heading} — ${data.name}`,
    description: `${dict.legal.terms_heading} — ${data.name}`,
    robots: { index: true, follow: true },
  };
}

export default async function TermsPage({
  params,
}: PageProps<"/[locale]/apps/[slug]/terms">) {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || !isAppSlug(slug)) notFound();
  const typedLocale = locale as Locale;
  const dict = await getDictionary(typedLocale);
  const { data } = await loadApp(slug, typedLocale);
  const { Component } = await loadAppTerms(slug, typedLocale);

  return (
    <article className="flex flex-col gap-6 py-12">
      <header className="flex flex-col gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="text-sm uppercase tracking-widest text-zinc-500">
          {data.name}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <strong>{dict.legal.last_updated}:</strong> {data.terms.lastUpdated}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <strong>{dict.legal.governing_law}:</strong>{" "}
          {data.terms.governingLaw}
        </p>
      </header>
      <div className="prose prose-zinc dark:prose-invert max-w-3xl">
        <Component />
      </div>
      <footer className="border-t border-zinc-200 pt-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        <strong>{dict.legal.contact}:</strong>{" "}
        <a
          href={`mailto:${data.terms.contactEmail}`}
          className="underline-offset-4 hover:underline"
        >
          {data.terms.contactEmail}
        </a>
      </footer>
    </article>
  );
}
