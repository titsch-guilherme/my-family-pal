import type { OwnPasskeys, Passkey } from '../../domain/passkey.ts';

/** In the tab, for the audit captures: `two` starts with the new passkey already registered. */
const PASSKEYS_KEY = 'mfp.fake.passkeys';

/** The passkeys of the approved prototype: synthetic data. */
export function createFakeOwnPasskeys(): OwnPasskeys {
  const today = new Date();
  today.setHours(10, 34, 0, 0);
  const old: Passkey = { id: 'pk_old', name: 'Windows Hello', createdAt: new Date(2026, 10, 12, 9, 5) };
  const added: Passkey = { id: 'pk_new', name: 'Chaves do iCloud', createdAt: today };
  let removed: string | null = null;
  return {
    list: async () => (sessionStorage.getItem(PASSKEYS_KEY) === 'two' ? [added, old] : [old]).filter(({ id }) => id !== removed),
    prepare: async () => ({ id: crypto.randomUUID(), expiresAt: new Date(Date.now() + 5 * 60_000), signInNeeded: false }),
    execute: async ({ id }) => void (removed = id),
  };
}
