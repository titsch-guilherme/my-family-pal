import { createHash } from 'node:crypto';

/** TTL padrão do registro de idempotência (RNF-CQRS-DISP-001, ADR-0020): 24 h. */
export const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60;

/** Resposta de um command guardada para reprodução idêntica em repetições. */
export interface IdempotencyRecord {
  /** Escopo da chave: o `userId` do ator (chaves de usuários diferentes nunca colidem). */
  readonly scope: string;
  readonly key: string;
  /** Nome do command (`CreateItem`). */
  readonly operation: string;
  /** Hash do command + corpo; mesmo key com outro corpo => 409. */
  readonly fingerprint: string;
  readonly status: number;
  readonly body: unknown;
  readonly createdAt: string;
  /** Epoch em segundos (atributo TTL do DynamoDB). */
  readonly expiresAt: number;
}

/**
 * Porta de idempotência.
 * - `after-response`: o kit chama `save` depois que o handler terminou (ex.: in-memory).
 * - `transactional`: o adaptador do serviço grava o registro NA MESMA transação do estado e do
 *   outbox (ADR-0019/0020); o kit só faz `find` antes e nunca chama `save`.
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

/** Implementação em memória (testes e execução local). */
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
