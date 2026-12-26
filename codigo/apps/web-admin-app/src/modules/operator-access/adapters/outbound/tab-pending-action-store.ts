// The sign-in leaves the page, so the confirmed action crosses it in the tab's sessionStorage. It may hold the name, e-mail
// and reason the operator typed: it is erased when read and is worth nothing after the confirmation expires.
import type { PendingAction, PendingActionStore } from '../../domain/sensitive-action.ts';

/** One `kind` of action never takes the place of another. */
export function createTabPendingActionStore<TAction>(kind: 'team-action' | 'passkey-removal', storage: () => Storage = () => globalThis.sessionStorage): PendingActionStore<TAction> {
  const key = `mfp.admin.pending-${kind}`;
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
