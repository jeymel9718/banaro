"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n-config";

interface Props {
  current: Locale;
  labels: Record<Locale, string>;
}

export function LocaleSwitcher({ current, labels }: Props) {
  const pathname = usePathname();

  function pathFor(target: Locale) {
    if (!pathname) return `/${target}`;
    const segments = pathname.split("/");
    if (segments.length > 1 && (locales as readonly string[]).includes(segments[1]!)) {
      segments[1] = target;
      return segments.join("/") || `/${target}`;
    }
    return `/${target}${pathname}`;
  }

  return (
    <ul className="flex items-center gap-2 text-sm">
      {locales.map((l) => {
        const isCurrent = l === current;
        return (
          <li key={l}>
            <Link
              href={pathFor(l)}
              hrefLang={l}
              aria-current={isCurrent ? "true" : undefined}
              className={
                isCurrent
                  ? "font-medium text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100"
              }
            >
              {labels[l]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
