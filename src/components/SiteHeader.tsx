import Link from "next/link";
import { LocaleSwitcher } from "./LocaleSwitcher";
import type { Locale } from "@/lib/i18n-config";
import type { Dictionary } from "@/lib/dictionaries";

export function SiteHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link
          href={`/${locale}`}
          className="text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 rounded"
        >
          {dict.site.name}
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href={`/${locale}/apps`}
            className="text-sm text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            {dict.nav.apps}
          </Link>
          <LocaleSwitcher
            current={locale}
            labels={{
              en: dict.locale.switch_to_en,
              es: dict.locale.switch_to_es,
            }}
          />
        </nav>
      </div>
    </header>
  );
}
