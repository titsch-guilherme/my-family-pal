import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { SessionProvider, SessionSnapshot } from '../session.ts';

const SessionContext = createContext<SessionProvider | null>(null);

/** Provides the session port to the React tree. */
export function SessionContextProvider(props: { readonly provider: SessionProvider; readonly children?: ReactNode }) {
  return <SessionContext.Provider value={props.provider}>{props.children}</SessionContext.Provider>;
}

export function useSessionProvider(): SessionProvider {
  const provider = useContext(SessionContext);
  if (!provider) throw new Error('SessionProvider missing: wrap the tree with <SessionContextProvider>.');
  return provider;
}

/** Reactive session state (re-renders on login/logout/refresh). */
export function useSession(): SessionSnapshot {
  const provider = useSessionProvider();
  return useSyncExternalStore(provider.subscribe, provider.getSnapshot, provider.getSnapshot);
}
