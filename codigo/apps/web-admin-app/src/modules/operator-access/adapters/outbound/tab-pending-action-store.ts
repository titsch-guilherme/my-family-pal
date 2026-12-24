// The sign-in leaves the page, so the confirmed action crosses it in the tab's sessionStorage. It holds the name, e-mail
// and reason the operator typed: it is erased when read and is worth nothing after the confirmation expires.
import type { PendingAction, PendingActionStore } from '../../domain/team.ts';

const KEY = 'mfp.admin.pending-team-action';

export function createTabPendingActionStore(storage: () => Storage = () => globalThis.sessionStorage): PendingActionStore {
  return {
    save: (pending) => storage().setItem(KEY, JSON.stringify(pending)),
    take() {
      try {
        const kept = storage().getItem(KEY);
        storage().removeItem(KEY);
        if (!kept) return null;
        const { expiresAt, ...pending } = JSON.parse(kept) as Omit<PendingAction, 'expiresAt'> & { readonly expiresAt: string };
        return { ...pending, expiresAt: new Date(expiresAt) };
      } catch {
        return null;
      }
    },
  };
}
