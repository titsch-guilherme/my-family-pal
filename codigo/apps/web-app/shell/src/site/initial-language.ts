// Initial language of the web-app (RN-LND-IDIOMA-007): the landing's "Entrar" and "Usar no navegador" open
// `/app/?lang=<page language>`. That language wins before login and is kept in the same essential cookie the landing
// uses (`mfp_lang`, Path=/), so a reload keeps it. Without `?lang=`, the cookie, then the browser languages.
// After login the profile language prevails, once the profile has one.

import { LANGUAGE_COOKIE, isSiteLocale, preferredLocale, type SiteLocale } from '@mfp/web-navigation';
import { readCookie, type CookieJar } from '@mfp/web-consent';

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export interface LanguageEnvironment {
  readonly search: string;
  readonly jar: CookieJar;
  readonly languages: readonly string[];
  readonly secure: boolean;
}

export function resolveInitialLanguage(env: LanguageEnvironment): SiteLocale {
  const fromQuery = new URLSearchParams(env.search).get('lang');
  if (isSiteLocale(fromQuery)) {
    const secure = env.secure ? '; Secure' : '';
    env.jar.cookie = `${LANGUAGE_COOKIE}=${fromQuery}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure}`;
    return fromQuery;
  }
  const fromCookie = readCookie(env.jar.cookie, LANGUAGE_COOKIE);
  return isSiteLocale(fromCookie) ? fromCookie : preferredLocale(env.languages);
}

/** Applies the initial language to the page (`<html lang>`) and returns it. */
export function applyInitialLanguage(doc: Document = document, nav: Navigator = navigator): SiteLocale {
  const locale = resolveInitialLanguage({
    search: doc.location?.search ?? '',
    jar: doc,
    languages: nav.languages ?? [nav.language],
    secure: doc.location?.protocol === 'https:',
  });
  doc.documentElement.lang = locale;
  return locale;
}
