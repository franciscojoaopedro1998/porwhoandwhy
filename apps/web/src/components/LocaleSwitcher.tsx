import { m } from "#/paraglide/messages";
import { getLocale, locales, setLocale } from "#/paraglide/runtime";

export default function LocaleSwitcher() {
  const current = getLocale();
  return (
    <fieldset className="flex items-center gap-1" aria-label={m.language_label()}>
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => setLocale(locale)}
          aria-pressed={locale === current}
          className="rounded-full px-3 py-1 font-mono text-xs uppercase transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {locale}
        </button>
      ))}
    </fieldset>
  );
}
