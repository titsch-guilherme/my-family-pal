// A sign-in with the passkey reloads the dashboard. The reason crosses it in the tab's sessionStorage and is erased when read.
import type { KeptReason, KeptReasonStore } from '../../domain/reason.ts';

const KEY = 'mfp.admin.kept-reason';

export function createTabKeptReasonStore(storage: () => Storage = () => globalThis.sessionStorage): KeptReasonStore {
  return {
    save: (kept) => storage().setItem(KEY, JSON.stringify(kept)),
    take() {
      try {
        const kept = storage().getItem(KEY);
        storage().removeItem(KEY);
        return kept ? (JSON.parse(kept) as KeptReason) : null;
      } catch {
        return null;
      }
    },
  };
}
