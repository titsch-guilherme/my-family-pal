// Destination order chosen by the member (RF-APP-NAV-010, RN-APP-NAV-013). Port + local adapter.
// The rule asks for the same order on all the member's devices (the member's own preference, ADR-0042: applies at once
// on the device and is sent when there is a connection; on conflict, the latest wins). While there is no member
// preferences endpoint, the adapter keeps it only in this browser (localStorage: it is a preference, not personal data,
// ADR-0038). The remote adapter replaces this one without changing the UI.

export interface StoredOrder {
  readonly order: readonly string[];
  /** Epoch ms of the change (for "the latest wins" across devices). */
  readonly updatedAt: number;
}

export interface NavigationOrderStore {
  get(memberKey: string): StoredOrder | null;
  set(memberKey: string, order: readonly string[] | null): void;
  subscribe(listener: () => void): () => void;
}

const PREFIX = 'mfp.navigation.order.v1:';

export function createLocalNavigationOrderStore(storage: Storage | null = typeof localStorage === 'undefined' ? null : localStorage, now: () => number = Date.now): NavigationOrderStore {
  const listeners = new Set<() => void>();
  const cache = new Map<string, StoredOrder | null>();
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
        // Armazenamento cheio ou bloqueado: a ordem vale nesta aba.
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
