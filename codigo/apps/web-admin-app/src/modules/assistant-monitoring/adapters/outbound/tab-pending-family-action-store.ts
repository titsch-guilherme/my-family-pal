// Like the store of the settings: the confirmed action crosses the sign-in in the tab's sessionStorage, is erased when
// read and is worth nothing after the confirmation expires.
import type { PendingFamilyAction, PendingFamilyActionStore } from '../../domain/family-assistant.ts';

const KEY = 'mfp.admin.pending-family-assistant';

export function createTabPendingFamilyActionStore(storage: () => Storage = () => globalThis.sessionStorage): PendingFamilyActionStore {
  return {
    save: (pending) => storage().setItem(KEY, JSON.stringify(pending)),
    take() {
      try {
        const kept = storage().getItem(KEY);
        storage().removeItem(KEY);
        if (!kept) return null;
        const { expiresAt, ...pending } = JSON.parse(kept) as Omit<PendingFamilyAction, 'expiresAt'> & { readonly expiresAt: string };
        return { ...pending, expiresAt: new Date(expiresAt) };
      } catch {
        return null;
      }
    },
  };
}
