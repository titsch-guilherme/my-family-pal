import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import type { DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';

/** `PK=IDEMP#<userId>#<key>`, `SK=IDEMP`. The per-user scope avoids reusing another person's response. */
export const idempotencyItem = (record: IdempotencyRecord) => ({
  PK: `IDEMP#${record.scope}#${record.key}`,
  SK: 'IDEMP',
  entity: 'Idempotency',
  ...record,
});

/**
 * `transactional` store: READ only. The write happens inside the repository transaction
 * (state + outbox + idempotency), so the kit never calls `save` (see `IdempotencyStore`).
 */
export class DynamoIdempotencyStore implements IdempotencyStore {
  readonly mode = 'transactional' as const;
  readonly #client: DocumentClientLike;
  readonly #tableName: string;
  readonly #nowSeconds: () => number;

  constructor(client: DocumentClientLike, tableName: string, nowSeconds: () => number = () => Date.now() / 1000) {
    this.#client = client;
    this.#tableName = tableName;
    this.#nowSeconds = nowSeconds;
  }

  async find(scope: string, key: string): Promise<IdempotencyRecord | undefined> {
    const out = (await this.#client.send(
      new GetCommand({
        TableName: this.#tableName,
        Key: { PK: `IDEMP#${scope}#${key}`, SK: 'IDEMP' },
        ConsistentRead: true,
      }),
    )) as { Item?: IdempotencyRecord } | undefined;
    const record = out?.Item;
    // DynamoDB TTL deletes late: check expiration on read.
    if (!record || record.expiresAt <= this.#nowSeconds()) return undefined;
    return record;
  }

  save(): Promise<void> {
    return Promise.reject(new Error('DynamoIdempotencyStore is transactional: the repository does the write.'));
  }
}
