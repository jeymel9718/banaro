import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppCard } from "@/components/AppCard";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale, type Locale } from "@/lib/i18n-config";
import { loadAllApps } from "@/lib/content";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/apps">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.apps.page_title,
    description: dict.apps.page_description,
  };
}

export default async function AppsPage({
  params,
}: PageProps<"/[locale]/apps">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = await getDictionary(typedLocale);
  const apps = await loadAllApps(typedLocale);

  return (
    <section className="flex flex-col gap-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          {dict.apps.page_title}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          {dict.apps.page_description}
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map(({ data }) => (
          <AppCard
            key={data.slug}
            app={data}
            locale={typedLocale}
            dict={dict}
          />
        ))}
      </div>
    </section>
  );
}
