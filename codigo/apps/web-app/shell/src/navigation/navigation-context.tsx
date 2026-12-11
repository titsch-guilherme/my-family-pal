// Estado da navegação principal no shell: destinos lançados neste ambiente, ordem do membro, último lugar de cada
// destino (RN-APP-NAV-004) e selos publicados pelos módulos (RN-APP-NAV-007).

import { useSession } from '@mfp/web-auth/react';
import {
  DESTINATIONS,
  getDestinationBadges,
  normalizeOrder,
  subscribeDestinationBadges,
  type Destination,
  type DestinationBadges,
  type DestinationId,
} from '@mfp/web-navigation';
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { useRemoteStates } from '../remotes/remote-context.tsx';
import { createLocalNavigationOrderStore, type NavigationOrderStore } from './order-store.ts';

const defaultStore = createLocalNavigationOrderStore();
const StoreContext = createContext<NavigationOrderStore>(defaultStore);

export function NavigationOrderStoreProvider(props: { readonly store: NavigationOrderStore; readonly children?: ReactNode }) {
  return <StoreContext.Provider value={props.store}>{props.children}</StoreContext.Provider>;
}

/**
 * Destinos lançados neste ambiente (RN-APP-NAV-002: destino que não existe não aparece, nem desativado): um destino
 * entra quando algum módulo dele está no config.json; as seções são as dos módulos configurados.
 */
export function useLaunchedDestinations(): readonly Destination[] {
  const states = useRemoteStates();
  const key = Object.entries(states)
    .filter(([, s]) => s.status !== 'unconfigured')
    .map(([id]) => id)
    .join();
  return useMemo(() => {
    const configured = new Set(key.split(','));
    return DESTINATIONS.flatMap((d) => {
      if (d.sections.length === 0) return configured.has(d.mounts[0] ?? '') ? [d] : [];
      const sections = d.sections.filter((s) => configured.has(s.moduleId));
      return sections.length ? [{ ...d, sections, root: sections[0]!.to }] : [];
    });
  }, [key]);
}

/** A ordem é do membro (não da família): a chave é a identidade da sessão. */
function useMemberKey(): string {
  try {
    return useSession().session?.user.subject ?? 'anonymous';
  } catch {
    // Sem provedor de sessão (só em testes do shell sem runtime): o provedor nunca aparece depois, a ordem dos hooks não muda.
    return 'anonymous';
  }
}

export interface NavigationOrder {
  /** Destinos lançados, na ordem do membro (Início sempre primeiro). */
  readonly destinations: readonly Destination[];
  readonly order: readonly DestinationId[];
  readonly save: (order: readonly DestinationId[]) => void;
  readonly restoreDefault: () => void;
}

export function useNavigationOrder(): NavigationOrder {
  const store = useContext(StoreContext);
  const memberKey = useMemberKey();
  const launched = useLaunchedDestinations();
  const stored = useSyncExternalStore(store.subscribe, () => store.get(memberKey), () => store.get(memberKey));
  const available = useMemo(() => launched.map((d) => d.id), [launched]);
  const order = useMemo(() => normalizeOrder(stored?.order, available), [stored, available]);
  const destinations = useMemo(() => order.map((id) => launched.find((d) => d.id === id)!), [order, launched]);
  const save = useCallback((next: readonly DestinationId[]) => store.set(memberKey, next), [store, memberKey]);
  const restoreDefault = useCallback(() => store.set(memberKey, null), [store, memberKey]);
  return { destinations, order, save, restoreDefault };
}

export function useDestinationBadges(): DestinationBadges {
  return useSyncExternalStore(subscribeDestinationBadges, getDestinationBadges, getDestinationBadges);
}
