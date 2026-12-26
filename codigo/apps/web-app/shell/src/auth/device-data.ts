import type { SessionProvider } from '@mfp/web-auth';

// What this browser keeps of the family (RN-IDF-AUTH-007 and -015, ADR-0038): the read cache in memory and the `mfp.` entries of the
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

/** Erases the family's data from this browser. */
export function forgetFamilyData(queryClient: { clear(): void }): void {
  queryClient.clear();
  for (const storage of storages()) {
    for (const key of Object.keys(storage)) {
      if (key.startsWith('mfp.') && !OF_THE_BROWSER.some((kept) => key.startsWith(kept))) storage.removeItem(key);
    }
  }
}

/**
 * The session the screens get: signing out also erases the family's data, so the next account on this browser finds
 * none of it (RF-IDF-AUTH-008). A session that only expired keeps the drafts for the person who comes back.
 */
export function forgettingOnSignOut(session: SessionProvider, queryClient: { clear(): void }): SessionProvider {
  return {
    ...session,
    async signOut() {
      try {
        await session.signOut();
      } finally {
        // After the session ends, so a screen still open cannot write its draft again.
        forgetFamilyData(queryClient);
      }
    },
  };
}
