import { getLocale } from "#/paraglide/runtime";

// Português de Angola (pt-AO) e inglês britânico para datas e números. Fuso de negócio: Africa/Luanda.
const intlLocale = () => (getLocale() === "pt" ? "pt-AO" : "en-GB");
const TZ = "Africa/Luanda";

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(intlLocale(), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TZ,
  }).format(new Date(iso));

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat(intlLocale(), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));

export function formatRelative(iso: string, now = Date.now()) {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const rtf = new Intl.RelativeTimeFormat(intlLocale(), { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, seconds] of steps) {
    if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
  }
  return rtf.format(Math.round(diff), "second");
}

export const formatAOA = (value: number) =>
  new Intl.NumberFormat(intlLocale(), {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 0,
  }).format(value);

export const formatBytes = (bytes: number) =>
  bytes >= 1_000_000
    ? `${(bytes / 1_000_000).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1000))} KB`;

/** 2 310 → "2,3 mil" / "2.3K". */
export const formatCompact = (value: number) =>
  new Intl.NumberFormat(intlLocale(), { notation: "compact", maximumFractionDigits: 1 }).format(
    value,
  );
