import Link from "next/link";
import { InternalBadge } from "./InternalBadge";
import type { AppData } from "@/lib/content";
import type { Locale } from "@/lib/i18n-config";
import type { Dictionary } from "@/lib/dictionaries";

interface AppCardProps {
  app: AppData;
  locale: Locale;
  dict: Dictionary;
}

export function AppCard({ app, locale, dict }: AppCardProps) {
  return (
    <article className="group flex flex-col gap-3 rounded-lg border border-zinc-200 p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight">
          <Link
            href={`/${locale}/apps/${app.slug}`}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-500 rounded"
          >
            {app.name}
          </Link>
        </h3>
        {app.status === "internal" && (
          <InternalBadge label={dict.apps.internal_badge} />
        )}
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{app.tagline}</p>
      <ul
        aria-label={dict.apps.platforms_label}
        className="flex flex-wrap gap-1.5 mt-auto"
      >
        {app.platforms.map((p) => (
          <li
            key={p}
            className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-mono dark:bg-zinc-900"
          >
            {p}
          </li>
        ))}
      </ul>
    </article>
  );
}
