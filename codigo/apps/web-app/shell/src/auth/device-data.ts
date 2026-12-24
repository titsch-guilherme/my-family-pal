// What this browser keeps of the family (RN-IDF-AUTH-015): the read cache in memory and the `mfp.` entries of the
// storages (drafts, changes not sent yet, state of a workout). Choices of the browser itself stay.

/** Entries that say nothing about the family: tour already seen, notice and sound of the rest timer, local fakes. */
const OF_THE_BROWSER = ['mfp.onboarding.seen', 'mfp.workouts.noticeAsked', 'mfp.workouts.restSound', 'mfp.dev-session.', 'mfp.dev-fake.'];

const storages = (): Storage[] => {
  try {
    return [globalThis.localStorage, globalThis.sessionStorage];
  } catch {
    return []; // storage blocked by the browser: nothing was kept
  }
};

/** Erases the family's data from this browser. */
export function forgetFamilyData(queryClient: { clear(): void }): void {
  queryClient.clear();
  for (const storage of storages()) {
    for (const key of Object.keys(storage)) {
      if (key.startsWith('mfp.') && !OF_THE_BROWSER.some((kept) => key.startsWith(kept))) storage.removeItem(key);
    }
  }
}
