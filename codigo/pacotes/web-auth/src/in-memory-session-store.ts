import { ANONYMOUS, UNKNOWN, type Session, type SessionSnapshot } from './session.ts';

/** Guarda a sessão só em memória (nada em localStorage/sessionStorage) e notifica assinantes. */
export interface InMemorySessionStore {
  getSnapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  set(session: Session | null): void;
  /** Volta ao estado `unknown` (ex.: antes de restaurar). */
  reset(): void;
}

export function createInMemorySessionStore(initial: SessionSnapshot = UNKNOWN): InMemorySessionStore {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  const emit = (next: SessionSnapshot) => {
    snapshot = next;
    for (const listener of listeners) listener();
  };
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(session) {
      emit(session ? Object.freeze({ status: 'authenticated', session }) : ANONYMOUS);
    },
    reset() {
      emit(UNKNOWN);
    },
  };
}
