import { BRAND_NAME, BRAND_TAGLINE } from "@pww/shared";
import { getLocale } from "#/paraglide/runtime";

/**
 * SEO por rota: título, descrição, canónico, hreflang (pt-AO / en / x-default), Open Graph, Twitter e JSON-LD.
 * Uso: `head: () => seo({ title, description, path: "/d/slug", jsonLd: [...] })`.
 * `path` é SEMPRE o caminho sem locale; o prefixo /en é acrescentado aqui.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? "http://localhost:5173").replace(
  /\/$/,
  "",
);

export const urlFor = (path: string, locale: "pt" | "en" = "pt") =>
  `${SITE_URL}${locale === "en" ? `/en${path === "/" ? "" : path}` : path}`;

type JsonLd = Record<string, unknown>;

export function seo(options: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  image?: string;
  noindex?: boolean;
  jsonLd?: JsonLd[];
}) {
  const locale = getLocale() === "en" ? "en" : "pt";
  const canonical = urlFor(options.path, locale);
  const title = options.title.includes(BRAND_NAME)
    ? options.title
    : `${options.title} · ${BRAND_NAME}`;
  const description =
    options.description.length > 160
      ? `${options.description.slice(0, 157).trimEnd()}…`
      : options.description;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: options.noindex ? "noindex, follow" : "index, follow, max-image-preview:large",
      },
      { property: "og:site_name", content: BRAND_NAME },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:type", content: options.type ?? "website" },
      { property: "og:locale", content: locale === "en" ? "en_GB" : "pt_AO" },
      ...(options.image ? [{ property: "og:image", content: options.image }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: "pt-AO", href: urlFor(options.path, "pt") },
      { rel: "alternate", hrefLang: "en", href: urlFor(options.path, "en") },
      { rel: "alternate", hrefLang: "x-default", href: urlFor(options.path, "pt") },
    ],
    scripts: (options.jsonLd ?? []).map((data) => ({
      type: "application/ld+json",
      children: JSON.stringify({ "@context": "https://schema.org", ...data }),
    })),
  };
}

// ── Construtores de JSON-LD (schema.org) ─────────────────────────────────────────────────────────

export const organizationLd = (): JsonLd => ({
  "@type": "Organization",
  name: BRAND_NAME,
  url: SITE_URL,
  slogan: BRAND_TAGLINE,
  areaServed: "AO",
});

/** Caixa de pesquisa nos resultados do Google (sitelinks search box). */
export const websiteLd = (): JsonLd => ({
  "@type": "WebSite",
  name: BRAND_NAME,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbLd = (items: { name: string; path: string }[]): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: urlFor(item.path, getLocale() === "en" ? "en" : "pt"),
  })),
});

export const faqLd = (qas: { q: string; a: string }[]): JsonLd => ({
  "@type": "FAQPage",
  mainEntity: qas.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

export const itemListLd = (items: { name: string; path: string }[]): JsonLd => ({
  "@type": "ItemList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    url: urlFor(item.path),
  })),
});

/**
 * Conteúdo com paywall: o Google pede `isAccessibleForFree: false` + `hasPart` com o selector do bloco pago,
 * para não tratar o conteúdo protegido como "cloaking".
 */
export const paywalledArticleLd = (o: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  author: { name: string; path: string };
  region: string;
  isReport?: boolean;
}): JsonLd => ({
  "@type": o.isReport ? "Report" : "Article",
  headline: o.headline,
  description: o.description,
  url: urlFor(o.path),
  datePublished: o.datePublished,
  inLanguage: "pt-AO",
  contentLocation: { "@type": "Place", name: `${o.region}, Angola` },
  author: { "@type": "Person", name: o.author.name, url: urlFor(o.author.path) },
  publisher: { "@type": "Organization", name: BRAND_NAME, url: SITE_URL },
  isAccessibleForFree: false,
  hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".paywalled" },
});

export const profilePageLd = (o: {
  name: string;
  path: string;
  description: string;
  jobTitle: string;
  region: string;
}): JsonLd => ({
  "@type": "ProfilePage",
  url: urlFor(o.path),
  mainEntity: {
    "@type": "Person",
    name: o.name,
    description: o.description,
    jobTitle: o.jobTitle,
    homeLocation: { "@type": "Place", name: `${o.region}, Angola` },
    memberOf: { "@type": "Organization", name: BRAND_NAME },
  },
});
