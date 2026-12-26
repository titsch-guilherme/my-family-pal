import type { SessionProvider } from '@mfp/web-auth';
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';

/** Erases the family's data from this browser: the read cache in memory and the storages. */
export function forgetFamilyData(queryClient: { clear(): void }): void {
  queryClient.clear();
  forgetFamilyStorage();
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
