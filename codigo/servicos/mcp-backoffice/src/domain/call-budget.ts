const WINDOW_MS = 1_000;

/**
 * Calls per second of each operator (RN-BKO-MCP-008). It lives in the memory of one instance: it stops a client in a loop,
 * and the limit that covers all the instances is the API's.
 */
export class CallBudget {
  readonly #limit: number;
  readonly #calls = new Map<string, number[]>();

  constructor(limit: number) {
    this.#limit = limit;
  }

  /** Spends one call; the seconds to wait when there is none left. */
  spend(operator: string, now: number): number | undefined {
    for (const [key, times] of this.#calls) if ((times.at(-1) ?? 0) <= now - WINDOW_MS) this.#calls.delete(key);
    const recent = (this.#calls.get(operator) ?? []).filter((time) => time > now - WINDOW_MS);
    if (recent.length >= this.#limit) return Math.max(1, Math.ceil(((recent[0] ?? now) + WINDOW_MS - now) / 1_000));
    this.#calls.set(operator, [...recent, now]);
    return undefined;
  }
}
