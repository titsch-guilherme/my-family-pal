// Like the store of the settings: the confirmed action crosses the sign-in in the tab's sessionStorage, is erased when
// read and is worth nothing after the confirmation expires.
import type { PendingAction, PendingActionStore } from '../../domain/confirmed-action.ts';

/** `about`: one kind of action never takes what another one left. */
export function createTabPendingActionStore<TAction>(about: string, storage: () => Storage = () => globalThis.sessionStorage): PendingActionStore<TAction> {
  const key = `mfp.admin.pending-${about}`;
  return {
    save: (pending) => storage().setItem(key, JSON.stringify(pending)),
    take() {
      try {
        const kept = storage().getItem(key);
        storage().removeItem(key);
        if (!kept) return null;
        const { expiresAt, ...pending } = JSON.parse(kept) as Omit<PendingAction<TAction>, 'expiresAt'> & { readonly expiresAt: string };
        return { ...pending, expiresAt: new Date(expiresAt) };
      } catch {
        return null;
      }
    },
  };
}
