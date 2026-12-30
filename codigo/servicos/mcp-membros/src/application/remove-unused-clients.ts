import type { ClientRegistry, ClientUses } from '../ports/client-registry.ts';

/** Time from the registration to the first call. An AI app registers itself right before it asks the person to sign in. */
export const FIRST_USE_MS = 2 * 24 * 60 * 60 * 1_000;

export interface RemovalResult {
  readonly checked: number;
  readonly removed: number;
  readonly failed: number;
  /** False: the time was over, and the next run goes on. */
  readonly finished: boolean;
}

export interface RemovalPace {
  readonly now: () => Date;
  /** Waits between two questions to Cognito, whose quota is the one the server uses to say who is asking for access. */
  readonly pause: () => Promise<void>;
  readonly endsAt: Date;
}

/** The pool takes 10,000 clients, and anyone can register one: the ones that nobody uses leave (ADR-0093). */
export const removeUnusedClients = async (registry: ClientRegistry, uses: ClientUses, { now, pause, endsAt }: RemovalPace): Promise<RemovalResult> => {
  let checked = 0;
  let removed = 0;
  let failed = 0;
  for await (const clientId of registry.registered()) {
    if (now() >= endsAt) return { checked, removed, failed, finished: false };
    checked += 1;
    // Not in the `try`: with no answer about the use, nothing is removed.
    if (await uses.isInUse(clientId, now())) continue;
    try {
      await pause();
      const registeredAt = await registry.registeredAt(clientId);
      if (!registeredAt || now().getTime() - registeredAt.getTime() < FIRST_USE_MS) continue;
      await registry.remove(clientId);
      removed += 1;
    } catch {
      // The next run tries it again.
      failed += 1;
    }
  }
  return { checked, removed, failed, finished: true };
};
