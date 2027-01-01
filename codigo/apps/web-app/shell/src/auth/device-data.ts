import { accountOfSession, sameAccount, type Account, type SessionProvider } from '@mfp/web-auth';
import { onMyFamily, type MyFamily } from '@mfp/web-networking';
import { claimFamilyStorage, claimStorageOfFamily, forgetFamilyStorage, onFamilyForgotten, readOwner, STORAGE_OWNER, tellFamilyForgotten } from '@mfp/web-runtime/device-storage';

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
    async signOut(options) {
      try {
        await session.signOut(options);
      } finally {
        // After the session ends, so a screen still open cannot write its draft again.
        forgetFamilyData(queryClient);
      }
    },
  };
}

/** The cache of TanStack Query, as far as it is erased here. */
interface ReadCache {
  removeQueries(filters: ReadFilter & { readonly type: 'inactive' }): void;
  resetQueries(filters: ReadFilter): Promise<void>;
  getMutationCache(): { clear(): void };
}
interface ReadFilter {
  readonly predicate: (query: { readonly queryKey: readonly unknown[] }) => boolean;
}

/**
 * The family module changes the family, on a screen that is still open: it drops its own reads (`forgetOtherFamilies`), and the
 * name of the family that was left is for "Criar sua família" to say.
 */
const DROPPED_BY_THE_FAMILY_MODULE: readonly unknown[] = ['family', 'family-left'];

/** How long after a command of this page changed the family a read may still give the one of before, or none (the projection is behind). */
const BEHIND_MS = 30_000;

export interface FamilyWatch {
  /** How many times the family changed without this page doing it: what is on the screen is of the one before. */
  changes(): number;
  subscribe(listener: () => void): () => void;
  /** Erases what the screens of the family before kept as they closed. */
  closed(): void;
  /** Before the effects of any screen, which is where the family is read and forgotten. Returns how to stop. */
  start(): () => void;
}

/**
 * Changing family without leaving the account keeps the page: what every module read and kept of the one before goes, in any
 * module that exists or comes to exist (ADR-0038 item 3, DIV-2772). Any read of the context tells the family
 * (`readMyContext`), so a change made on another tab or device is noticed by whichever module reads it first. Then the
 * screens start over too (`changes`): what they hold is of the family before. A change made here, by an invite, by creating
 * or by leaving, keeps the screen that makes it. What a module keeps in memory outside the cache it drops itself, with
 * `onFamilyForgotten` (rule R8 of the architecture check).
 */
export function watchFamily(session: SessionProvider, queryClient: ReadCache): FamilyWatch {
  let current: string | null | undefined;
  let changedAt = 0;
  /** What a read that is behind may still say, and until when. */
  const behind = new Map<string | null, number>();
  let changes = 0;
  let telling = false;
  let eraseAgain = () => {};
  const listeners = new Set<() => void>();
  /** A read on the screen starts again from nothing. */
  const drop = (predicate: ReadFilter['predicate']) => {
    queryClient.getMutationCache().clear();
    queryClient.removeQueries({ type: 'inactive', predicate });
    void queryClient.resetQueries({ predicate });
  };
  const ofOtherModules: ReadFilter['predicate'] = ({ queryKey }) => !DROPPED_BY_THE_FAMILY_MODULE.includes(queryKey[0]);
  const changeHere = (familyId: string | null) => {
    changedAt = performance.now();
    behind.set(current ?? null, Date.now() + BEHIND_MS);
    behind.delete(familyId);
    current = familyId;
  };
  const tellModules = () => {
    telling = true;
    tellFamilyForgotten();
    telling = false;
  };
  // A screen of this page forgot the family: leaving the account, accepting an invite, "Criar sua família".
  const forgotten = () => {
    if (telling) return;
    changeHere(null);
    drop(ofOtherModules);
    // Whose browser this is was erased with the rest: without it the next account would keep what this one writes from now on.
    const live = session.getSnapshot().session;
    if (live) claimFamilyStorage(accountOfSession(live));
  };
  const told = ({ familyId, askedAt }: MyFamily) => {
    const here = askedAt === undefined;
    // An answer from before the change, or of a projection that does not know yet what this page did.
    if (!here && (askedAt < changedAt || Date.now() < (behind.get(familyId) ?? 0))) return;
    if (familyId === current) return;
    const before = current ?? null;
    if (here) changeHere(familyId);
    else current = familyId;
    const storage = claimStorageOfFamily(familyId, before);
    if (before === null && !storage.erased) return;
    changedAt = performance.now();
    tellModules();
    drop(here ? ofOtherModules : () => true);
    if (here) return;
    eraseAgain = storage.eraseAgain;
    changes += 1;
    for (const listener of listeners) listener();
  };
  return {
    changes: () => changes,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    closed() {
      eraseAgain();
      tellModules();
    },
    start() {
      const stops = [onFamilyForgotten(forgotten), onMyFamily(told)];
      return () => stops.forEach((stop) => stop());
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
  const endedElsewhere = async () => {
    if (session.getSnapshot().status !== 'authenticated') return;
    await session.checkSession?.();
    if (session.getSnapshot().status === 'anonymous') forgetFamilyData(queryClient);
  };
  check();
  session.subscribe(check);
  // Another tab changed the owner of the shared storage: this one shows the previous person until its token ends.
  globalThis.addEventListener('storage', ({ key, newValue }) => {
    if (key !== STORAGE_OWNER || !account) return;
    const owner = readOwner(newValue);
    if (owner && !sameAccount(account, owner)) see(owner);
    // Erased there: the person signed out, or only left the family. The session they share tells which (DIV-2783).
    else if (!owner && !changed) void endedElsewhere();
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
