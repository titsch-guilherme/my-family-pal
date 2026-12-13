import { createHash } from 'node:crypto';

/** Default TTL of the idempotency record (RNF-CQRS-DISP-001, ADR-0020): 24 h. */
export const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60;

/** Response of a command stored to be replayed identically on retries. */
export interface IdempotencyRecord {
  /** Key scope: the actor's `userId` (keys of different users never collide). */
  readonly scope: string;
  readonly key: string;
  /** Nome do command (`CreateItem`). */
  readonly operation: string;
  /** Hash of command + body; same key with another body => 409. */
  readonly fingerprint: string;
  readonly status: number;
  readonly body: unknown;
  readonly createdAt: string;
  /** Epoch in seconds (DynamoDB TTL attribute). */
  readonly expiresAt: number;
}

/**
 * Idempotency port.
 * - `after-response`: the kit calls `save` after the handler finished (e.g. in-memory).
 * - `transactional`: the service adapter writes the record IN THE SAME transaction as the state and the
 *   outbox (ADR-0019/0020); the kit only calls `find` before and never calls `save`.
 */
export interface IdempotencyStore {
  readonly mode: 'after-response' | 'transactional';
  find(scope: string, key: string): Promise<IdempotencyRecord | undefined>;
  save(record: IdempotencyRecord): Promise<void>;
}

export const stableStringify = (value: unknown): string => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
};

export const fingerprintOf = (operation: string, body: unknown): string =>
  createHash('sha256').update(operation).update('\n').update(stableStringify(body)).digest('hex');

/** In-memory implementation (tests and local runs). */
export class InMemoryIdempotencyStore implements IdempotencyStore {
  readonly mode = 'after-response' as const;
  readonly #records = new Map<string, IdempotencyRecord>();
  readonly #now: () => number;

  constructor(now: () => number = () => Date.now()) {
    this.#now = now;
  }

  find(scope: string, key: string): Promise<IdempotencyRecord | undefined> {
    const id = `${scope}#${key}`;
    const record = this.#records.get(id);
    if (record && record.expiresAt * 1000 <= this.#now()) {
      this.#records.delete(id);
      return Promise.resolve(undefined);
    }
    return Promise.resolve(record);
  }

  save(record: IdempotencyRecord): Promise<void> {
    const id = `${record.scope}#${record.key}`;
    if (!this.#records.has(id)) this.#records.set(id, record);
    return Promise.resolve();
  }
}
