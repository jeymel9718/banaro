import Link from "next/link";
import { loadAllApps } from "@/lib/content";
import type { Locale } from "@/lib/i18n-config";
import type { Dictionary } from "@/lib/dictionaries";

export async function Footer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const apps = await loadAllApps(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10 text-sm text-zinc-600 dark:text-zinc-400 md:flex-row md:justify-between">
        <p>
          © {year} {dict.site.name}. {dict.site.footer_rights}
        </p>
        <ul className="flex flex-col gap-2 md:items-end">
          {apps.map(({ data }) => (
            <li key={data.slug} className="flex flex-wrap gap-3">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {data.name}:
              </span>
              <Link
                href={`/${locale}/apps/${data.slug}/privacy`}
                className="underline-offset-4 hover:underline"
              >
                {dict.legal.privacy_heading}
              </Link>
              <Link
                href={`/${locale}/apps/${data.slug}/terms`}
                className="underline-offset-4 hover:underline"
              >
                {dict.legal.terms_heading}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
