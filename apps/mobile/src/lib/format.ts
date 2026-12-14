import type { Locale } from "@/i18n";

const intlLocale = (locale: Locale) => (locale === "pt" ? "pt-PT" : "en-GB");

/** Kwanzas (AOA), sem casas decimais. */
export function formatAOA(value: number, locale: Locale) {
  const amount = new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: 0,
  }).format(value);
  return `${amount} Kz`;
}

export function formatDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatShortDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "2-digit",
    month: "short",
  }).format(new Date(iso));
}

/** Números grandes em forma curta ("1,2 mil" / "1.2K"). */
export function formatCompact(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale(locale), {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Tempo relativo curto, no tom do produto ("há 12 min" / "12 min ago"). */
export function formatRelative(iso: string, locale: Locale) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(0, Math.round(diff / 60_000));
  if (minutes < 1) return locale === "pt" ? "agora" : "just now";
  if (minutes < 60) return locale === "pt" ? `há ${minutes} min` : `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return locale === "pt" ? `há ${hours} h` : `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return locale === "pt" ? `há ${days} d` : `${days} d ago`;
  return formatDate(iso, locale);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
