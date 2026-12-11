// Ordem dos destinos escolhida pelo membro (RF-APP-NAV-010, RN-APP-NAV-013). Porta + adaptador local.
// A regra pede a mesma ordem em todos os aparelhos do membro (preferência do próprio membro, ADR-0042: vale na hora
// no aparelho e é enviada quando houver conexão; conflito, vale a mais recente). Enquanto não há endpoint de
// preferências do membro, o adaptador guarda só neste navegador (localStorage: é preferência, não dado pessoal,
// ADR-0038). O adaptador remoto entra no lugar deste sem mudar a UI.

export interface StoredOrder {
  readonly order: readonly string[];
  /** Epoch ms da mudança (para "vale a mais recente" entre aparelhos). */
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
