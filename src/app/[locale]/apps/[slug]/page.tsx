import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InternalBadge } from "@/components/InternalBadge";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale, locales, type Locale } from "@/lib/i18n-config";
import { appSlugs, isAppSlug, loadApp } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    appSlugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/apps/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || !isAppSlug(slug)) return {};
  const { data } = await loadApp(slug, locale);
  return { title: data.name, description: data.tagline };
}

export default async function AppDetailPage({
  params,
}: PageProps<"/[locale]/apps/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || !isAppSlug(slug)) notFound();
  const typedLocale = locale as Locale;
  const dict = await getDictionary(typedLocale);
  const { data, Component } = await loadApp(slug, typedLocale);

  return (
    <article className="flex flex-col gap-8 py-12">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{data.name}</h1>
          {data.status === "internal" && (
            <InternalBadge label={dict.apps.internal_badge} />
          )}
        </div>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          {data.tagline}
        </p>
      </header>

      {data.status === "internal" && (
        <aside
          role="note"
          className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
        >
          {dict.apps.internal_disclaimer}
        </aside>
      )}

      <div className="prose prose-zinc dark:prose-invert max-w-3xl">
        <Component />
      </div>

      <section className="flex flex-col gap-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
          {dict.apps.tech_stack_label}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {data.techStack.map((t) => (
            <li
              key={t}
              className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-mono dark:bg-zinc-900"
            >
              {t}
            </li>
          ))}
        </ul>
      </section>

      <nav className="flex flex-wrap gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link
          href={`/${typedLocale}/apps/${data.slug}/privacy`}
          className="text-sm underline-offset-4 hover:underline"
        >
          {dict.legal.privacy_heading} →
        </Link>
        <Link
          href={`/${typedLocale}/apps/${data.slug}/terms`}
          className="text-sm underline-offset-4 hover:underline"
        >
          {dict.legal.terms_heading} →
        </Link>
      </nav>
    </article>
  );
}
