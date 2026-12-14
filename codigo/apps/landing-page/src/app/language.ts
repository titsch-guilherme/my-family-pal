// Language chosen by hand, kept in an essential first-party cookie readable by the web-app too
// (RN-LND-IDIOMA-005: it does not depend on cookie consent). Dismissing the suggestion is remembered as well.

import { readCookie, cookieString } from '@mfp/web-consent';
import { DEFAULT_SITE_LOCALE, LANGUAGE_COOKIE, isSiteLocale, preferredLocale, type SiteLocale } from '@mfp/web-navigation';

export const LANGUAGE_HINT_COOKIE = 'mfp_lang_hint';
const ONE_YEAR = 365 * 24 * 60 * 60;

export interface CookieJar {
  cookie: string;
}

export function savedLanguage(jar: CookieJar): SiteLocale | null {
  const value = readCookie(jar.cookie, LANGUAGE_COOKIE);
  return isSiteLocale(value) ? value : null;
}

export function saveLanguage(jar: CookieJar, locale: SiteLocale, secure: boolean): void {
  jar.cookie = cookieString(LANGUAGE_COOKIE, locale, { maxAgeSeconds: ONE_YEAR, secure });
}

export const hintDismissed = (jar: CookieJar): boolean => readCookie(jar.cookie, LANGUAGE_HINT_COOKIE) === 'dismissed';

export function dismissHint(jar: CookieJar, secure: boolean): void {
  jar.cookie = cookieString(LANGUAGE_HINT_COOKIE, 'dismissed', { maxAgeSeconds: ONE_YEAR, secure });
}

export interface LanguageInput {
  readonly locale: SiteLocale;
  /** `null` on reserved addresses and on the 404 (no language version). */
  readonly alternates: Readonly<Record<SiteLocale, string>> | null;
  readonly saved: SiteLocale | null;
  readonly browserLanguages: readonly string[];
  readonly hintDismissed: boolean;
  /** Personal links from the emails (`/waitlist/confirm`, `/waitlist/leave`): the token lives in the fragment and
   * the page runs its command at once, so it never moves to the other language on its own (cr01 LND-004). */
  readonly personalLink?: boolean;
}

export type LanguageDecision = { readonly kind: 'stay'; readonly hint: boolean } | { readonly kind: 'redirect'; readonly to: string };

/**
 * RF-LND-IDIOMA-002: an explicit prefix always wins; an unprefixed address follows only a choice made by hand
 * (pt-BR → `/pt-br/`); the browser language never moves the visitor, it only shows the suggestion strip.
 */
export function decideLanguage(input: LanguageInput): LanguageDecision {
  if (!input.alternates || input.locale !== DEFAULT_SITE_LOCALE || input.personalLink) return { kind: 'stay', hint: false };
  if (input.saved === 'pt-BR') return { kind: 'redirect', to: input.alternates['pt-BR'] };
  const wanted = preferredLocale(input.browserLanguages);
  return { kind: 'stay', hint: input.saved === null && wanted === 'pt-BR' && !input.hintDismissed };
}
