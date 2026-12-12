// Public-site languages (landing-page; the web-app reads the same `?lang=` and cookie).
// en-US is the primary language and has no path prefix; pt-BR lives under `/pt-br/` with the SAME English slugs
// (RN-LND-IDIOMA-002). Reserved prefixes have no language version (RN-LND-IDIOMA-003).

export const SITE_LOCALES = ['en-US', 'pt-BR'] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];
export const DEFAULT_SITE_LOCALE: SiteLocale = 'en-US';

/** Path prefix of each language (`''` = no prefix). */
export const LOCALE_PREFIX: Readonly<Record<SiteLocale, string>> = { 'en-US': '', 'pt-BR': '/pt-br' };

/** Paths owned by other components or with their own rules: never localized, never the landing 404. */
export const RESERVED_PREFIXES = ['/app', '/api', '/agent', '/invite', '/.well-known'] as const;

/** Name of the essential cookie that keeps the language chosen by hand (RN-LND-IDIOMA-005). */
export const LANGUAGE_COOKIE = 'mfp_lang';

export const isSiteLocale = (value: unknown): value is SiteLocale => SITE_LOCALES.includes(value as SiteLocale);

export const isReservedPath = (pathname: string): boolean =>
  RESERVED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/** Language given by the address: `/pt-br/...` → pt-BR; anything else → en-US. */
export function localeFromPath(pathname: string): SiteLocale {
  return pathname === '/pt-br' || pathname.startsWith('/pt-br/') ? 'pt-BR' : 'en-US';
}

/** True when the address carries a language prefix (only pt-BR has one). */
export const hasLocalePrefix = (pathname: string): boolean => localeFromPath(pathname) !== DEFAULT_SITE_LOCALE;

/** `/pt-br/features/` → `/features/`; `/pt-br` → `/`. */
export function unlocalizePath(pathname: string): string {
  if (!hasLocalePrefix(pathname)) return pathname || '/';
  const rest = pathname.slice(LOCALE_PREFIX['pt-BR'].length);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** Same page in the given language: `/features/` + pt-BR → `/pt-br/features/`. Reserved paths stay as they are. */
export function localizePath(pathname: string, locale: SiteLocale): string {
  const base = unlocalizePath(pathname);
  if (isReservedPath(base)) return base;
  return `${LOCALE_PREFIX[locale]}${base}`;
}

/** Best match for the browser languages; only Portuguese changes the default (RN-LND-IDIOMA-001). */
export function preferredLocale(languages: readonly string[]): SiteLocale {
  const first = languages.find((tag) => /^[a-z]{2,3}(-|$)/i.test(tag));
  return first && /^pt(-|$)/i.test(first) ? 'pt-BR' : 'en-US';
}

/** Web-app entry carrying the page language as the initial language (RN-LND-IDIOMA-007). */
export const webAppEntry = (locale: SiteLocale, path = '/app/'): string => `${path}?lang=${locale}`;

/** Public legal pages, same slug in both languages (RN-LND-LEGAL-006). */
export type LegalPage = 'privacy' | 'terms' | 'delete-account';

/**
 * Address of a legal page in the given language, for the links of the web-app (terms on first access, invite and
 * the "É dependente" notice). `anchor` without `#`, e.g. `dependents` (RN-LND-LEGAL-007).
 */
export const legalHref = (page: LegalPage, locale: SiteLocale, anchor?: string): string =>
  `${LOCALE_PREFIX[locale]}/${page}/${anchor ? `#${anchor}` : ''}`;

/**
 * Language of the web-app UI, read when the text is rendered: the shell writes it to `<html lang>` at start
 * (RN-LND-IDIOMA-007); without it, the browser languages. en-US is the primary language (RNF-I18N-001).
 */
export function uiLocale(doc: Document | undefined = globalThis.document, nav: Navigator | undefined = globalThis.navigator): SiteLocale {
  const lang = doc?.documentElement?.lang;
  if (isSiteLocale(lang)) return lang;
  return preferredLocale(nav ? (nav.languages ?? [nav.language]) : []);
}

/** Picks the text of the current UI language. For short texts that live next to the code (skeletons, shell). */
export const tr = (ptBR: string, enUS: string): string => (uiLocale() === 'pt-BR' ? ptBR : enUS);

/** Catalog of the current UI language, resolved on every read so a test or the shell can change `<html lang>`. */
export function localized<T extends object>(catalogs: Readonly<Record<SiteLocale, T>>): T {
  return new Proxy({} as T, { get: (_target, key) => catalogs[uiLocale()][key as keyof T] });
}
