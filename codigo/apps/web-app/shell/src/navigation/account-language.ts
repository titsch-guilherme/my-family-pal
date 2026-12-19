// Language of the account (RF-IDF-MEMBRO-011, ADR-0082): once the member preferences have a language, it wins over the
// initial language (RN-LND-IDIOMA-007) and goes to `<html lang>`, which every text of the shell and the modules reads
// when it renders. `null` (or no choice) follows the system: the initial language of the page.

import { getMemberPreferences, subscribeMemberPreferences, type SiteLocale } from '@mfp/web-navigation';
import { useEffect, useSyncExternalStore } from 'react';

const chosen = () => getMemberPreferences().preferences.language?.value ?? null;

/** The language the app shows: the account's choice, else `initial`. Keeps `<html lang>` in step. */
export function useAccountLanguage(initial: SiteLocale, doc: Document = document): SiteLocale {
  const language = useSyncExternalStore(subscribeMemberPreferences, chosen, chosen) ?? initial;
  if (doc.documentElement.lang !== language) doc.documentElement.lang = language;
  useEffect(() => {
    if (doc.documentElement.lang !== language) doc.documentElement.lang = language;
  }, [doc, language]);
  return language;
}
