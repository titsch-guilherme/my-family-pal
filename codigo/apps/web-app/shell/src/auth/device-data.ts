import { accountOfSession, sameAccount, type Account, type SessionProvider } from '@mfp/web-auth';
import { claimFamilyStorage, forgetFamilyStorage, readOwner, STORAGE_OWNER } from '@mfp/web-runtime/device-storage';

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

export interface AccountWatch {
  /** Another account signed in: this page must start over. */
  changed(): boolean;
  subscribe(listener: () => void): () => void;
  /** Erases what the previous person's screens kept as they closed, and loads the page again. */
  startOver(reload: () => void): void;
}

/**
 * Whoever comes back after the session expired may be someone else, on the same page (e-mail and password), after a page
 * load (Google) or on another tab: another account takes nothing of the previous one, as after signing out
 * (RN-IDF-AUTH-007, ADR-0038, DIV-2500), and the same one keeps everything. Subscribe before the screens do: the data goes
 * before they show again. What the modules keep in memory only a page load erases, so `changed()` asks for one.
 */
export function watchAccount(session: SessionProvider, queryClient: { clear(): void }): AccountWatch {
  let account: Account | null = null;
  let changed = false;
  let eraseAgain = () => {};
  const listeners = new Set<() => void>();
  const see = (now: Account) => {
    const other = account !== null && !sameAccount(account, now);
    account = now;
    if (!other) return void claimFamilyStorage(now);
    changed = true;
    session.withholdTokens?.();
    queryClient.clear();
    eraseAgain = claimFamilyStorage(now);
    for (const listener of listeners) listener();
  };
  const check = () => {
    const live = session.getSnapshot().session;
    if (live) see(accountOfSession(live));
  };
  check();
  session.subscribe(check);
  // Another tab changed the owner of the shared storage: this one shows the previous person until its token ends.
  globalThis.addEventListener('storage', ({ key, newValue }) => {
    const owner = key === STORAGE_OWNER ? readOwner(newValue) : null;
    if (account && owner && !sameAccount(account, owner)) see(owner);
  });
  // A warning such as the one of a workout still being sent (DEC-644) would hold the previous person's page open, and what
  // it protects can no longer be sent. Here, before any module, because Chromium calls these listeners in the order they came.
  globalThis.addEventListener('beforeunload', (event) => changed && event.stopImmediatePropagation(), { capture: true });
  return {
    changed: () => changed,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    startOver(reload) {
      queryClient.clear();
      eraseAgain();
      reload();
    },
  };
}
