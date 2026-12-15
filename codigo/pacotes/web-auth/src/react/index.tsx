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

const NO_SESSION: SessionSnapshot = { status: 'unknown', session: null };
const noSubscribe = () => () => undefined;

/** The session when the tree has one, `null` session otherwise (screens that also render standalone or in tests). */
export function useOptionalSession(): SessionSnapshot {
  const provider = useContext(SessionContext);
  return useSyncExternalStore(provider?.subscribe ?? noSubscribe, provider?.getSnapshot ?? (() => NO_SESSION), provider?.getSnapshot ?? (() => NO_SESSION));
}
