// Languages of the landing (RN-LND-IDIOMA-001). Same values as `SiteLocale` in @mfp/web-navigation; repeated here
// because `domain/` imports nothing outside itself.
export type Locale = 'en-US' | 'pt-BR';
export type Localized<T> = Readonly<Record<Locale, T>>;

/** Landing mode (RN-LND-ESPERA-001): waitlist before the apps ship, launch after. */
export type LandingMode = 'waitlist' | 'launch';

/** Dates follow the page language (RN-LND-IDIOMA-008): "December 8, 2026" / "8 de dezembro de 2026". */
export function formatLongDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date);
}
