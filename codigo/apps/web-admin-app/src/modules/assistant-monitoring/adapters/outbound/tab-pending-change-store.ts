// The sign-in leaves the page, so the confirmed change crosses it in the tab's sessionStorage. It is erased when read and
// is worth nothing after the confirmation expires.
import type { PartPreview, PendingChangeStore, PreparedChange } from '../../domain/settings.ts';

const KEY = 'mfp.admin.pending-assistant-settings';

interface Kept extends Omit<PreparedChange, 'parts'> {
  readonly parts: readonly (Omit<PartPreview, 'expiresAt'> & { readonly expiresAt: string })[];
}

export function createTabPendingChangeStore(storage: () => Storage = () => globalThis.sessionStorage): PendingChangeStore {
  return {
    save: (change) => storage().setItem(KEY, JSON.stringify(change)),
    take() {
      try {
        const kept = storage().getItem(KEY);
        storage().removeItem(KEY);
        if (!kept) return null;
        const { edit, parts } = JSON.parse(kept) as Kept;
        return { edit, parts: parts.map((part) => ({ ...part, expiresAt: new Date(part.expiresAt) }) as PartPreview) };
      } catch {
        return null;
      }
    },
  };
}
