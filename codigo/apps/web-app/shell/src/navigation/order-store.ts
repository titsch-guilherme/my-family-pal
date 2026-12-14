import { getMemberPreferences, subscribeMemberPreferences, updateMemberPreferences } from '@mfp/web-navigation';

// Destination order and Home shortcuts chosen by the member (RF-APP-NAV-010, RN-APP-NAV-013, RF-INI-ATALHO-002). Port +
// adapters. The rule asks for the same choice on all the member's devices (ADR-0042 preference pattern, ADR-0070): the
// app uses the member preferences store of @mfp/web-navigation, synced with servico-identidade-familia. The local
// adapter (localStorage) stays for tests and for a shell without a session.

export interface StoredOrder {
  readonly order: readonly string[];
  /** Epoch ms of the change (for "the latest wins" across devices). */
  readonly updatedAt: number;
}

export interface NavigationOrderStore {
  get(memberKey: string): StoredOrder | null;
  set(memberKey: string, order: readonly string[] | null): void;
  /** Home shortcuts; `null`: never chosen (default shortcuts, RN-INI-ATALHO-003). */
  getShortcuts(memberKey: string): readonly string[] | null;
  /** Saves order and shortcuts together (one "Salvar"); `null` goes back to the default. */
  setShortcuts(memberKey: string, shortcuts: readonly string[] | null): void;
  subscribe(listener: () => void): () => void;
}

/** The app's store: the member preferences of @mfp/web-navigation (ADR-0070). The member key is the session's. */
export function createPreferencesNavigationOrderStore(): NavigationOrderStore {
  let lastOrder: { source: unknown; value: StoredOrder | null } = { source: undefined, value: null };
  return {
    get() {
      const field = getMemberPreferences().preferences.navigationOrder;
      if (lastOrder.source !== field) {
        lastOrder = { source: field, value: field?.value ? { order: field.value, updatedAt: Date.parse(field.updatedAt) || 0 } : null };
      }
      return lastOrder.value;
    },
    set(_memberKey, order) {
      updateMemberPreferences({ navigationOrder: order ? [...order] : null });
    },
    getShortcuts() {
      return getMemberPreferences().preferences.homeShortcuts?.value ?? null;
    },
    setShortcuts(_memberKey, shortcuts) {
      updateMemberPreferences({ homeShortcuts: shortcuts ? [...shortcuts] : null });
    },
    subscribe: subscribeMemberPreferences,
  };
}

const PREFIX = 'mfp.navigation.order.v1:';
const SHORTCUTS_PREFIX = 'mfp.home.shortcuts.v1:';

export function createLocalNavigationOrderStore(storage: Storage | null = typeof localStorage === 'undefined' ? null : localStorage, now: () => number = Date.now): NavigationOrderStore {
  const listeners = new Set<() => void>();
  const cache = new Map<string, StoredOrder | null>();
  const shortcuts = new Map<string, readonly string[] | null>();
  const notify = () => {
    for (const listener of listeners) listener();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key?.startsWith(PREFIX)) {
        cache.delete(event.key.slice(PREFIX.length));
        notify();
      }
    });
  }
  return {
    get(memberKey) {
      if (cache.has(memberKey)) return cache.get(memberKey) ?? null;
      let value: StoredOrder | null = null;
      try {
        const raw = storage?.getItem(PREFIX + memberKey);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object' && Array.isArray((parsed as StoredOrder).order)) {
          value = { order: (parsed as StoredOrder).order.filter((x): x is string => typeof x === 'string'), updatedAt: Number((parsed as StoredOrder).updatedAt) || 0 };
        }
      } catch {
        value = null;
      }
      cache.set(memberKey, value);
      return value;
    },
    set(memberKey, order) {
      const value = order ? { order: [...order], updatedAt: now() } : null;
      cache.set(memberKey, value);
      try {
        if (value) storage?.setItem(PREFIX + memberKey, JSON.stringify(value));
        else storage?.removeItem(PREFIX + memberKey);
      } catch {
        // Storage full or blocked: the order applies in this tab.
      }
      notify();
    },
    getShortcuts(memberKey) {
      if (shortcuts.has(memberKey)) return shortcuts.get(memberKey) ?? null;
      let value: readonly string[] | null = null;
      try {
        const parsed: unknown = JSON.parse(storage?.getItem(SHORTCUTS_PREFIX + memberKey) ?? 'null');
        value = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : null;
      } catch {
        value = null;
      }
      shortcuts.set(memberKey, value);
      return value;
    },
    setShortcuts(memberKey, value) {
      shortcuts.set(memberKey, value ? [...value] : null);
      try {
        if (value) storage?.setItem(SHORTCUTS_PREFIX + memberKey, JSON.stringify(value));
        else storage?.removeItem(SHORTCUTS_PREFIX + memberKey);
      } catch {
        // Storage full or blocked: the choice applies in this tab.
      }
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function createMemoryNavigationOrderStore(): NavigationOrderStore {
  return createLocalNavigationOrderStore(null);
}
