import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n-config";

const SITE_NAME = "Banaro";

export function siteMetadata(
  pageTitle: string,
  description: string,
  locale: Locale,
): Metadata {
  return {
    title: { default: pageTitle, template: `%s — ${SITE_NAME}` },
    description,
    openGraph: {
      title: pageTitle,
      description,
      siteName: SITE_NAME,
      locale: locale === "es" ? "es_CO" : "en_US",
      type: "website",
    },
    alternates: {
      languages: {
        en: "/en",
        es: "/es",
      },
    },
  };
}

export function pageMetadata(
  pageTitle: string,
  description: string,
): Metadata {
  return {
    title: pageTitle,
    description,
    openGraph: { title: pageTitle, description },
  };
}
