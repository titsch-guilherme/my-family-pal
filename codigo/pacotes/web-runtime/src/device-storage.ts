import { sameAccount, type Account } from '@mfp/web-auth';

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

const forgetIn = (storage: Storage): void => {
  for (const key of Object.keys(storage)) {
    if (key.startsWith('mfp.') && !OF_THE_BROWSER.some((kept) => key.startsWith(kept))) storage.removeItem(key);
  }
};

/** Said on the window, which every module of the page shares, even one that brings its own copy of this file. */
const FAMILY_FORGOTTEN = 'mfp:family-forgotten';

/** Erases from this browser's storages what the modules kept of the family, and tells who has a copy in memory. */
export function forgetFamilyStorage(): void {
  storages().forEach(forgetIn);
  tellFamilyForgotten();
}

/** Only tells, for who already erased what had to go. */
export const tellFamilyForgotten = (): void => void globalThis.dispatchEvent(new Event(FAMILY_FORGOTTEN));

/**
 * For what a module keeps in memory beside the storages and has to drop with them: leaving the family, without leaving the
 * account, does not load the page again. Returns how to stop listening.
 */
export function onFamilyForgotten(listener: () => void): () => void {
  // Modules register when they load, which may also happen without a browser (their contract tests run in Node).
  globalThis.addEventListener?.(FAMILY_FORGOTTEN, listener);
  return () => globalThis.removeEventListener?.(FAMILY_FORGOTTEN, listener);
}

/** Whose entries a storage has. Erased with them. */
export const STORAGE_OWNER = 'mfp.account';

/** The account written in `STORAGE_OWNER`; `null` when none was. */
export const readOwner = (value: string | null): Account | null => {
  try {
    return JSON.parse(value ?? 'null') as Account | null;
  } catch {
    return {}; // not readable: nobody's
  }
};

const write = (storage: Storage, key: string, value: string | null): void => {
  try {
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  } catch {
    // storage full or blocked: only the change of account or of family within this page is noticed
  }
};
const own = (storage: Storage, account: Account): void => write(storage, STORAGE_OWNER, JSON.stringify(account));

/**
 * The account that signed in takes the storages: what another one left there is erased (ADR-0038 item 3), also after a page
 * load, as when it comes back from Google. Each storage has its own owner, because another tab may have changed only the
 * shared one: what the new account already kept there stays. Entries without an owner are from before it was written, and
 * stay. Returns how to erase again only what was erased here, for what the previous person's screens write as they close.
 */
export function claimFamilyStorage(account: Account): () => void {
  const taken = storages().filter((storage) => {
    const owner = readOwner(storage.getItem(STORAGE_OWNER));
    return owner !== null && !sameAccount(owner, account);
  });
  const erase = () => {
    for (const storage of taken) {
      forgetIn(storage);
      own(storage, account);
    }
  };
  erase();
  for (const storage of storages()) own(storage, account);
  return erase;
}

/** Whose family the entries of a storage are of. */
const STORAGE_FAMILY = 'mfp.family';

/**
 * The family the person is in takes the storages (ADR-0038 item 3). Each has its own owner, as with the account: when the
 * family was changed on another tab, the shared storage may already have what the person did in the new one, and it stays.
 * Entries without an owner are of `before`, the family this page knew. Says whether anything was erased, and how to erase
 * it again, for what the screens of before write as they close.
 */
export function claimStorageOfFamily(familyId: string | null, before: string | null): { readonly erased: boolean; readonly eraseAgain: () => void } {
  const taken = storages().filter((storage) => (storage.getItem(STORAGE_FAMILY) ?? before ?? familyId) !== familyId);
  const erase = () => {
    for (const storage of taken) {
      const account = storage.getItem(STORAGE_OWNER);
      forgetIn(storage);
      write(storage, STORAGE_OWNER, account);
      write(storage, STORAGE_FAMILY, familyId);
    }
  };
  erase();
  for (const storage of storages()) write(storage, STORAGE_FAMILY, familyId);
  return { erased: taken.length > 0, eraseAgain: erase };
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
