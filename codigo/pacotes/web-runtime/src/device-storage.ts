// What this browser keeps of the family between visits (RN-IDF-AUTH-007 and -015, ADR-0038): the `mfp.` entries of the
// storages (drafts, changes not sent yet, state of a workout). Choices of the browser itself stay.

/** Entries that say nothing about the family: tour already seen, notice and sound of the rest timer, local session signed out. */
const OF_THE_BROWSER = ['mfp.onboarding.seen', 'mfp.workouts.noticeAsked', 'mfp.workouts.restSound', 'mfp.dev-session.'];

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
