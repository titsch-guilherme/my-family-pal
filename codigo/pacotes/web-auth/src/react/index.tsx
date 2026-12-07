import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { SessionProvider, SessionSnapshot } from '../session.ts';

const SessionContext = createContext<SessionProvider | null>(null);

/** Disponibiliza a porta de sessão para a árvore React. */
export function SessionContextProvider(props: { readonly provider: SessionProvider; readonly children?: ReactNode }) {
  return <SessionContext.Provider value={props.provider}>{props.children}</SessionContext.Provider>;
}

export function useSessionProvider(): SessionProvider {
  const provider = useContext(SessionContext);
  if (!provider) throw new Error('SessionProvider ausente: envolva a árvore com <SessionContextProvider>.');
  return provider;
}

/** Estado reativo da sessão (re-renderiza em login/logout/renovação). */
export function useSession(): SessionSnapshot {
  const provider = useSessionProvider();
  return useSyncExternalStore(provider.subscribe, provider.getSnapshot, provider.getSnapshot);
}
