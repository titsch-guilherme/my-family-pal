import { ANONYMOUS, BLOCKED, UNKNOWN, type Session, type SessionSnapshot } from './session.ts';

/** Keeps the session in memory only (nothing in localStorage/sessionStorage) and notifies subscribers. */
export interface InMemorySessionStore {
  getSnapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  set(session: Session | null): void;
  /** No session, because the account is blocked. */
  setBlocked(): void;
  /** Goes back to the `unknown` state (e.g. before restoring). */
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
    setBlocked() {
      emit(BLOCKED);
    },
    reset() {
      emit(UNKNOWN);
    },
  };
}
