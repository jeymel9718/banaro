import { profile } from "@/lib/profile";
import type { Locale } from "@/lib/i18n-config";
import type { Dictionary } from "@/lib/dictionaries";

export function About({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const bio = locale === "es" ? profile.bio_es : profile.bio_en;
  return (
    <section className="flex flex-col gap-4 border-t border-zinc-200 py-12 dark:border-zinc-800">
      <h2 className="text-2xl font-semibold tracking-tight">
        {dict.home.about_heading}
      </h2>
      <p className="max-w-2xl text-base text-zinc-700 dark:text-zinc-300">
        {bio}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-500">
        {profile.location}
      </p>
      <ul className="flex flex-wrap gap-4 text-sm">
        <li>
          <a
            href={profile.links.github}
            className="text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
          >
            GitHub
          </a>
        </li>
        <li>
          <a
            href={profile.links.linkedin}
            className="text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
          >
            LinkedIn
          </a>
        </li>
        <li>
          <a
            href={`mailto:${profile.links.email}`}
            className="text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
          >
            {profile.links.email}
          </a>
        </li>
      </ul>
    </section>
  );
}
