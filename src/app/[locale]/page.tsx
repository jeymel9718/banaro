import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { AppCard } from "@/components/AppCard";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale, type Locale } from "@/lib/i18n-config";
import { loadAllApps } from "@/lib/content";

export default async function HomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = await getDictionary(typedLocale);
  const apps = await loadAllApps(typedLocale);
  const featured = apps.slice(0, 3);

  return (
    <>
      <Hero locale={typedLocale} dict={dict} />
      <About locale={typedLocale} dict={dict} />
      <section className="flex flex-col gap-6 border-t border-zinc-200 py-12 dark:border-zinc-800">
        <h2 className="text-2xl font-semibold tracking-tight">
          {dict.home.featured_heading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map(({ data }) => (
            <AppCard
              key={data.slug}
              app={data}
              locale={typedLocale}
              dict={dict}
            />
          ))}
        </div>
      </section>
    </>
  );
}
