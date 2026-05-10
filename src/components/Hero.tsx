import Link from "next/link";
import { profile } from "@/lib/profile";
import type { Locale } from "@/lib/i18n-config";
import type { Dictionary } from "@/lib/dictionaries";

export function Hero({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const role = locale === "es" ? profile.role_es : profile.role_en;
  return (
    <section className="flex flex-col gap-6 py-16">
      <p className="text-sm uppercase tracking-widest text-zinc-500 dark:text-zinc-500">
        {dict.site.name}
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        {profile.name}
      </h1>
      <p className="text-lg text-zinc-700 dark:text-zinc-300">{role}</p>
      <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
        {dict.home.hero_pitch}
      </p>
      <div>
        <Link
          href={`/${locale}/apps`}
          className="inline-flex items-center rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {dict.home.cta_apps}
        </Link>
      </div>
    </section>
  );
}
