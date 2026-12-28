import { accountOfSession, sameAccount, type Account, type SessionProvider } from '@mfp/web-auth';
import { claimFamilyStorage, forgetFamilyStorage } from '@mfp/web-runtime/device-storage';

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

/**
 * Whoever comes back after the session expired may be someone else, on the same page (e-mail and password) or after a page
 * load (Google): another account takes nothing of the previous one, as after signing out (RN-IDF-AUTH-007, ADR-0038,
 * DIV-2500), and the same one keeps everything. Subscribe before the screens do: the data goes before they show again.
 * What the modules keep in memory only a page load erases, so `changed()` asks for one.
 */
export function watchAccount(session: SessionProvider, queryClient: { clear(): void }): { changed(): boolean } {
  let account: Account | null = null;
  let changed = false;
  const check = () => {
    const live = session.getSnapshot().session;
    if (!live) return;
    const now = accountOfSession(live);
    if (account && !sameAccount(account, now)) {
      changed = true;
      forgetFamilyData(queryClient);
    }
    account = now;
    claimFamilyStorage(now);
  };
  check();
  session.subscribe(check);
  return { changed: () => changed };
}
