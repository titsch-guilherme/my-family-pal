// Main navigation state in the shell: destinations launched in this environment, member order, last place of each
// destination (RN-APP-NAV-004) and badges published by the modules (RN-APP-NAV-007).

import { useSession } from '@mfp/web-auth/react';
import {
  DESTINATIONS,
  getDestinationBadges,
  normalizeOrder,
  resolveShortcuts,
  type ShortcutOption,
  subscribeDestinationBadges,
  type Destination,
  type DestinationBadges,
  type DestinationId,
} from '@mfp/web-navigation';
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { useRemoteStates } from '../remotes/remote-context.tsx';
import { createPreferencesNavigationOrderStore, type NavigationOrderStore } from './order-store.ts';

const defaultStore = createPreferencesNavigationOrderStore();
const StoreContext = createContext<NavigationOrderStore>(defaultStore);

export function NavigationOrderStoreProvider(props: { readonly store: NavigationOrderStore; readonly children?: ReactNode }) {
  return <StoreContext.Provider value={props.store}>{props.children}</StoreContext.Provider>;
}

/**
 * Destinations launched in this environment (RN-APP-NAV-002: a destination that does not exist does not show, not even disabled): a destination
 * comes in when one of its modules is in config.json; the sections are those of the configured modules.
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

/** The order belongs to the member (not to the family): the key is the session identity. */
function useMemberKey(): string {
  try {
    return useSession().session?.user.subject ?? 'anonymous';
  } catch {
    // No session provider (only in shell tests without runtime): the provider never shows up later, the hook order does not change.
    return 'anonymous';
  }
}

export interface NavigationOrder {
  /** Launched destinations, in member order (Home always first). */
  readonly destinations: readonly Destination[];
  readonly order: readonly DestinationId[];
  readonly save: (order: readonly DestinationId[]) => void;
  /** Home shortcuts chosen by the member (`null`: never chosen) and the ones shown (RN-INI-ATALHO-003, -004). */
  readonly chosenShortcuts: readonly string[] | null;
  readonly shortcuts: readonly ShortcutOption[];
  readonly saveShortcuts: (shortcuts: readonly string[] | null) => void;
  /** "Restaurar padrão": order and shortcuts go back to the default (RN-INI-ATALHO-003). */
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
  const chosenShortcuts = useSyncExternalStore(store.subscribe, () => store.getShortcuts(memberKey), () => store.getShortcuts(memberKey));
  const shortcuts = useMemo(() => resolveShortcuts(chosenShortcuts, destinations), [chosenShortcuts, destinations]);
  const save = useCallback((next: readonly DestinationId[]) => store.set(memberKey, next), [store, memberKey]);
  const saveShortcuts = useCallback((next: readonly string[] | null) => store.setShortcuts(memberKey, next), [store, memberKey]);
  const restoreDefault = useCallback(() => {
    store.set(memberKey, null);
    store.setShortcuts(memberKey, null);
  }, [store, memberKey]);
  return { destinations, order, save, chosenShortcuts, shortcuts, saveShortcuts, restoreDefault };
}

export function useDestinationBadges(): DestinationBadges {
  return useSyncExternalStore(subscribeDestinationBadges, getDestinationBadges, getDestinationBadges);
}
