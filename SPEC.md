# Banaro — Portfolio Site Design Spec

## Context

Build **Banaro**, a personal portfolio website that showcases mobile applications and serves their per-app **privacy policy** and **terms of service** (both required by Google Play / App Store for any app that handles user data). Today there is no public-facing landing page for these apps; the privacy and ToS URLs requested by app stores need a permanent, professional home.

"Banaro" is the public-facing brand for the site — used in the `<title>`, header logo, footer copyright, OG metadata, and `package.json` name.

Banaro launches with one app — **NRA-Billing** (currently in `/home/jeison/Documents/Jar-Billing`, to be presented under the new public name). NRA-Billing is an **internal-use application**, not distributed to the general public, so the site must clearly communicate that while still hosting valid privacy-policy and terms-of-service URLs that can be referenced by reviewers, auditors, or regulators.

The site is intended to grow: more apps will be added as MDX files without code changes.

## Goals

- Public, fast-loading Banaro portfolio with hero / about, apps grid, per-app detail, per-app privacy policy, and per-app terms of service.
- Bilingual (English + Spanish) with locale-aware URLs.
- One app at launch (NRA-Billing) with an "Internal" badge and dedicated pages at `/{locale}/apps/nra-billing/privacy` and `/{locale}/apps/nra-billing/terms`.
- Adding a new app = drop MDX files in `/content/apps/` — no code changes.
- Lighthouse ≥ 95 on Performance, Accessibility, Best Practices, SEO for `/`, `/apps`, `/apps/[slug]/privacy`, and `/apps/[slug]/terms`.

## Non-goals

- No CMS, no database, no auth.
- No contact form, no blog, no analytics dashboard for v1.
- No app distribution / download hosting — store links only, and NRA-Billing has none publicly.

## Tech stack

| Concern        | Choice                              | Rationale                                                                 |
|----------------|-------------------------------------|---------------------------------------------------------------------------|
| Framework      | Next.js 16, App Router, TypeScript  | RSC, file-based routing, mature MDX + i18n stories, Vercel-native. (Note: Next 16 renamed `middleware.ts` to `proxy.ts` — same functionality, new convention.) |
| Styling        | Tailwind CSS v4                     | Utility-only per user preference. No component library.                    |
| Content        | MDX via `@next/mdx` + `gray-matter` | Frontmatter for typed metadata; MDX body for rich privacy-policy markup.   |
| i18n           | `next-intl`                         | First-class App Router support, locale-prefixed routes, message catalogs.  |
| Validation     | `zod`                               | Validate app frontmatter at build time so bad content fails the build.     |
| Package mgr    | npm                                 | Ships with Node; matches the local environment.                            |
| Hosting        | Vercel                              | Zero-config Next.js, automatic preview deploys, free SSL.                  |
| Lint / format  | ESLint (`next/core-web-vitals`) + Prettier | Standard Next.js stack.                                              |

## Repository layout

```
banaro/
├── content/
│   └── apps/
│       ├── nra-billing.en.mdx              # description (detail page body)
│       ├── nra-billing.es.mdx
│       ├── nra-billing.privacy.en.mdx
│       ├── nra-billing.privacy.es.mdx
│       ├── nra-billing.terms.en.mdx
│       └── nra-billing.terms.es.mdx
├── messages/
│   ├── en.json
│   └── es.json
├── public/
│   └── apps/
│       └── nra-billing/        # screenshots, icon
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                       # home / hero / about
│   │   │   ├── apps/
│   │   │   │   ├── page.tsx                   # apps grid
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx               # app detail
│   │   │   │       ├── privacy/page.tsx       # privacy policy
│   │   │   │       └── terms/page.tsx         # terms of service
│   │   │   └── not-found.tsx
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   │   ├── AppCard.tsx
│   │   ├── InternalBadge.tsx
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── LocaleSwitcher.tsx
│   │   ├── SiteHeader.tsx
│   │   └── Footer.tsx
│   ├── lib/
│   │   ├── content.ts          # MDX loader + zod schema
│   │   ├── profile.ts          # bio + social links
│   │   └── seo.ts              # generateMetadata helpers
│   ├── lib/i18n-config.ts      # locales, Locale type, hasLocale (safe for client)
│   ├── lib/dictionaries.ts     # server-only getDictionary() loader
│   └── proxy.ts                # locale detection + redirect (Next 16: was middleware.ts)
├── src/dictionaries/
│   ├── en.json
│   └── es.json
├── tailwind.config.ts
├── next.config.mjs
└── package.json
```

## Content model

`src/lib/content.ts` defines and exports the schema. All MDX files in `/content/apps/` MUST satisfy it; `loadApp()` throws on mismatch so the build fails fast.

```ts
const AppFrontmatter = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),       // URL segment
  name: z.string(),                              // public display name
  tagline: z.string().max(120),
  status: z.enum(['public', 'internal', 'archived']),
  platforms: z.array(z.enum(['ios', 'android', 'web'])).min(1),
  storeLinks: z.object({
    appStore: z.string().url().optional(),
    playStore: z.string().url().optional(),
    web: z.string().url().optional(),
  }).optional(),
  techStack: z.array(z.string()),
  screenshots: z.array(z.object({
    src: z.string(),                             // path under /public
    alt: z.string(),
  })).default([]),
  privacy: z.object({
    contactEmail: z.string().email(),
    lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
  terms: z.object({
    contactEmail: z.string().email(),
    lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    governingLaw: z.string(),                  // e.g. "Colombia" — surfaced on the terms page
  }),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
```

The MDX body below the frontmatter is the **app description** for the detail page. The privacy policy and terms of service live in sibling files: `{slug}.privacy.{locale}.mdx` and `{slug}.terms.{locale}.mdx`. Splitting them keeps each MDX file single-purpose and lets the build skip rendering legal text on the apps grid.

## Routing

| Path                                      | Page                              |
|-------------------------------------------|-----------------------------------|
| `/`                                       | Redirects to `/en` or `/es` via middleware (Accept-Language). |
| `/{locale}`                               | Home — Hero, About, "Featured apps" preview (3 most recent). |
| `/{locale}/apps`                          | Apps grid — every app, including internal, with badge.        |
| `/{locale}/apps/{slug}`                   | App detail — screenshots, description, tech stack, store links *or* internal-use disclaimer, links to privacy and terms. |
| `/{locale}/apps/{slug}/privacy`           | MDX-rendered privacy policy with last-updated date + contact email. |
| `/{locale}/apps/{slug}/terms`             | MDX-rendered terms of service with last-updated date, contact email, governing law. |
| `/sitemap.xml`, `/robots.txt`             | Auto-generated; `internal` apps still listed (they need crawlable privacy + terms URLs). |

`generateStaticParams()` enumerates `(locale, slug)` pairs from the content directory so every page is statically generated.

## Components

- **`AppCard`** — name, tagline, icon, status badge (`InternalBadge` if `status === 'internal'`), platform pills. Hides store buttons when `status !== 'public'`.
- **`InternalBadge`** — small Tailwind pill (`bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100`), label from i18n (`internal_app_badge`).
- **`Hero`** — "Banaro" wordmark, name, role, one-sentence pitch, CTA to `/apps`.
- **`About`** — short bio, location, links (GitHub, LinkedIn) from a single config file `src/lib/profile.ts`.
- **`LocaleSwitcher`** — toggles between `/en/...` and `/es/...` while preserving the path.
- **`SiteHeader`** — Banaro logo (text mark), nav (`Apps`), `LocaleSwitcher`.
- **`Footer`** — `© {year} Banaro`, link to `/apps`, and per-app privacy + terms URLs grouped under each app name.

No carousel, no modal, no animation library. Static markup; CSS-only `:hover` transitions.

## NRA-Billing specifics

The single launch app. Its MDX entries must include:

- `status: internal`
- `storeLinks` omitted (so the detail page renders the disclaimer instead of buttons)
- Detail-page disclaimer copy (in both locales): *"NRA-Billing is an internal application used by NRA staff. It is not distributed publicly and is not available on any app store. This page exists to provide the privacy policy and terms of service required for our internal review processes."*
- `privacy.contactEmail` and `terms.contactEmail`: a real address the user controls (TBD by user before launch)
- `privacy.lastUpdated` and `terms.lastUpdated`: today's date on first publish
- `terms.governingLaw`: country / jurisdiction NRA-Billing operates under

Starter MDX templates ship in the initial commit so the user fills in specifics rather than starting blank:

- **Privacy policy** must cover: data collected, purpose, storage location, retention, third parties, user rights, contact.
- **Terms of service** must cover: scope of use (internal staff only), acceptable use, intellectual property, account responsibilities, limitation of liability, termination, governing law, changes to the terms, contact.

## Styling

- Tailwind v4 with the `@theme` directive; tokens limited to: 1 brand color, neutral gray scale, 1 accent for links.
- Dark mode via `prefers-color-scheme`, no toggle for v1.
- Typography: system font stack (`font-sans`) + `font-mono` for tech-stack pills.
- Single global stylesheet `src/app/globals.css` containing `@import "tailwindcss";`, base resets, and prose styles for MDX.
- MDX rendered inside a `prose dark:prose-invert max-w-3xl` container (Tailwind Typography plugin — the only plugin used).

## SEO & metadata

- `generateMetadata` per route, populated from the app frontmatter (title, description, OG image = first screenshot or fallback). Site title template: `{page} — Banaro`.
- `<html lang={locale}>` + `<link rel="alternate" hreflang>` for the other locale on every page.
- `sitemap.ts` lists all `(locale, slug)` permutations including `/privacy` and `/terms` URLs.
- Privacy and terms pages explicitly emit `<meta name="robots" content="index,follow">` so app-store reviewers can fetch them.

## Accessibility

- All interactive elements native (`<a>`, `<button>`); no role-juggled `<div>`s.
- Visible focus rings via Tailwind's `focus-visible:ring-2`.
- Locale switcher uses `<a>` (not JS) so it works without hydration.
- Screenshots require non-empty `alt` (enforced by the zod schema).

## Performance budget

- Initial JS shipped to `/{locale}` page ≤ 100 KB gzipped (no client components on the home page beyond what RSC requires).
- Images via `next/image` with `sizes` attributes; screenshots stored as WebP under `/public`.
- No third-party scripts in v1.

## Deployment

- Vercel project linked to the repo's `main` branch.
- Environment variables: none required for v1.
- `vercel.json` not needed — defaults work.
- Custom domain to be added by user post-launch.

## Implementation steps

1. **Scaffold** — `npx create-next-app@latest banaro --typescript --tailwind --app --eslint --src-dir --use-npm`. Add Prettier. Set `package.json` `"name": "banaro"`.
2. **Install deps** — `npm install next-intl gray-matter zod @next/mdx @mdx-js/loader @mdx-js/react @types/mdx @tailwindcss/typography`.
3. **Wire i18n** — split into `src/lib/i18n-config.ts` (constants/types, safe for client) and `src/lib/dictionaries.ts` (server-only loader). `src/proxy.ts` does Accept-Language matching. JSON catalogs in `src/dictionaries/{en,es}.json`.
4. **Content loader** — `src/lib/content.ts` with the zod schema + `loadApp(slug, locale)`, `loadAllApps(locale)`, `loadAppPrivacy(slug, locale)`, `loadAppTerms(slug, locale)`.
5. **Layout, header, home** — `src/app/[locale]/layout.tsx` (with `SiteHeader` + `Footer`), `page.tsx` with `Hero` + `About` + featured apps.
6. **Apps grid** — `/{locale}/apps/page.tsx` rendering `AppCard` per item.
7. **App detail** — `/{locale}/apps/[slug]/page.tsx`: screenshots, MDX body, tech-stack pills, store-links *or* internal-use disclaimer, links to privacy and terms.
8. **Privacy page** — `/{locale}/apps/[slug]/privacy/page.tsx` rendering the privacy MDX with `lastUpdated` and contact email.
9. **Terms page** — `/{locale}/apps/[slug]/terms/page.tsx` rendering the terms MDX with `lastUpdated`, contact email, and governing law.
10. **NRA-Billing content** — author `nra-billing.{en,es}.mdx`, `nra-billing.privacy.{en,es}.mdx`, and `nra-billing.terms.{en,es}.mdx` (starter templates the user fills in). Add icon + screenshots to `/public/apps/nra-billing/`.
11. **SEO plumbing** — `generateMetadata` with the `— Banaro` title template, `sitemap.ts`, `robots.ts`, hreflang tags.
12. **Deploy** — push to GitHub, import to Vercel as project `banaro`, verify preview, promote to production.

## Critical files to create

- `src/lib/i18n-config.ts`, `src/lib/dictionaries.ts`, `src/proxy.ts` — i18n routing (Next 16 renamed middleware → proxy). The split is required because `proxy.ts` and the client `LocaleSwitcher` both need `Locale` and `locales` while the dictionary loader is server-only.
- `src/lib/content.ts` — schema + MDX loader (the type-safety backbone).
- `src/app/[locale]/apps/[slug]/privacy/page.tsx` and `.../terms/page.tsx` — the URLs app stores and reviewers will link to.
- `content/apps/nra-billing.{en,es}.mdx`, `nra-billing.privacy.{en,es}.mdx`, and `nra-billing.terms.{en,es}.mdx` — the only launch content.
- `src/components/AppCard.tsx` and `InternalBadge.tsx` — the UX pieces that distinguish internal from public apps.

## Verification

- `npm run dev` → visit `/`, confirm redirect to `/en` (or `/es` per browser locale). Header shows the **Banaro** wordmark.
- Page titles render as `… — Banaro`; footer reads `© {year} Banaro`.
- `/en/apps` shows NRA-Billing card with the "Internal" badge and no store buttons.
- `/en/apps/nra-billing` shows the disclaimer text and links to both `/privacy` and `/terms`.
- `/en/apps/nra-billing/privacy` renders the MDX privacy policy, `lastUpdated`, and contact email.
- `/en/apps/nra-billing/terms` renders the MDX terms, `lastUpdated`, contact email, and governing law.
- Switch to `/es/...`; the same six pages render in Spanish from the matching MDX files.
- `npm run build` succeeds with zero type errors and zero zod validation failures.
- Edit a frontmatter field to violate the schema (e.g., remove `terms.governingLaw`) → `npm run build` fails with a clear error pinpointing the file.
- `curl https://<preview>.vercel.app/sitemap.xml` lists every `(locale, slug)` plus `/privacy` and `/terms` URLs.
- Lighthouse on the deployed preview: ≥ 95 across all four categories on `/`, `/en/apps`, `/en/apps/nra-billing/privacy`, `/en/apps/nra-billing/terms`.
- Pa11y or axe-core devtools on the same four pages: zero violations.

## Open items for the user before implementation

- Real contact email for `privacy.contactEmail` and `terms.contactEmail` (can be the same address).
- Governing law / jurisdiction for NRA-Billing's terms of service.
- One-paragraph bio + GitHub / LinkedIn URLs for the About section.
- App icon and 2–4 screenshots for NRA-Billing under `/public/apps/nra-billing/`.
- Banaro brand color (defaults to neutral indigo if not provided) and wordmark style — plain text mark in the header unless a logo file is supplied.
