// What this browser keeps of the family between visits (RN-IDF-AUTH-007 and -015, ADR-0038): the `mfp.` entries of the
// storages (drafts, changes not sent yet, state of a workout). Choices of the browser itself stay.

/** The person refused the terms and is signing out: with Cognito the page leaves and comes back without its history. */
const TERMS_REFUSED = 'mfp.terms.refused';

/** Entries that say nothing about the family: tour already seen, notice and sound of the rest timer, local session signed out, terms refused. */
const OF_THE_BROWSER = [TERMS_REFUSED, 'mfp.onboarding.seen', 'mfp.workouts.noticeAsked', 'mfp.workouts.restSound', 'mfp.dev-session.'];

const storages = (): Storage[] => {
  try {
    return [globalThis.localStorage, globalThis.sessionStorage];
  } catch {
    return []; // storage blocked by the browser: nothing was kept
  }
};

/** Erases from this browser's storages what the modules kept of the family. */
export function forgetFamilyStorage(): void {
  for (const storage of storages()) {
    for (const key of Object.keys(storage)) {
      if (key.startsWith('mfp.') && !OF_THE_BROWSER.some((kept) => key.startsWith(kept))) storage.removeItem(key);
    }
  }
}

/**
 * Terms just refused in this tab (RF-IDF-AUTH-011 C02): whoever comes back signed out sees "Conta não criada" once, and
 * not the login. Set before signing out; the screen that shows it, or a new sign-in, clears it.
 */
export const termsRefused = {
  mark: (): void => {
    try {
      globalThis.sessionStorage.setItem(TERMS_REFUSED, '1');
    } catch {
      // storage blocked by the browser: the login shows instead
    }
  },
  marked: (): boolean => {
    try {
      return globalThis.sessionStorage.getItem(TERMS_REFUSED) !== null;
    } catch {
      return false;
    }
  },
  clear: (): void => {
    try {
      globalThis.sessionStorage.removeItem(TERMS_REFUSED);
    } catch {
      // storage blocked by the browser: nothing was kept
    }
  },
};
