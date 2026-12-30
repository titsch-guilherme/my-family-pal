/** The clients that registered themselves in the families' pool, for who removes the ones nobody uses (ADR-0093). */
export interface ClientRegistry {
  /** Ids, page by page. Never one of an app. */
  registered(): AsyncIterable<string>;
  /** `undefined`: it is gone, or it did not register itself, and then nobody here may remove it. */
  registeredAt(clientId: string): Promise<Date | undefined>;
  remove(clientId: string): Promise<void>;
}

/** Whether someone signed in with a client lately. */
export interface ClientUses {
  mark(clientId: string, now: Date): Promise<void>;
  isInUse(clientId: string, now: Date): Promise<boolean>;
}
