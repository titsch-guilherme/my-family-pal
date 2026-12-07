import type { ModuleId } from '@mfp/web-navigation';
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { RemoteRegistry, RemoteState, RemoteStates } from './remote-registry.ts';

const RemoteRegistryContext = createContext<RemoteRegistry | null>(null);

export function RemoteRegistryProvider(props: { readonly registry: RemoteRegistry; readonly children?: ReactNode }) {
  return <RemoteRegistryContext.Provider value={props.registry}>{props.children}</RemoteRegistryContext.Provider>;
}

export function useRemoteRegistry(): RemoteRegistry {
  const registry = useContext(RemoteRegistryContext);
  if (!registry) throw new Error('RemoteRegistryProvider ausente');
  return registry;
}

export function useRemoteStates(): RemoteStates {
  const registry = useRemoteRegistry();
  return useSyncExternalStore(registry.subscribe, registry.getSnapshot, registry.getSnapshot);
}

export function useRemoteState(id: ModuleId): RemoteState {
  return useRemoteStates()[id];
}
