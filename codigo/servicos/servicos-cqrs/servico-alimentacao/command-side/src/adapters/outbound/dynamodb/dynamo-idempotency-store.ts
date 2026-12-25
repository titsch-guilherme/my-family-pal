import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import type { DocumentClientLike } from './document-client.ts';

/** `PK=IDEMP#<userId>#<key>`, `SK=IDEMP`. O escopo por usuário evita reaproveitar a resposta de outra pessoa. */
export const idempotencyItem = (record: IdempotencyRecord) => ({
  PK: `IDEMP#${record.scope}#${record.key}`,
  SK: 'IDEMP',
  entity: 'Idempotency',
  ...record,
});

/** The record as part of a transaction, always its last item. */
export const idempotencyPut = (TableName: string, record: IdempotencyRecord, now: Date) => ({
  Put: {
    TableName,
    Item: idempotencyItem(record),
    // An expired key may still be in the table (DynamoDB TTL deletes late): the read ignores it, so the write takes it over.
    ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
    ExpressionAttributeValues: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
  },
});

/**
 * Store `transactional`: só LÊ. A gravação acontece dentro da transação do repositório
 * (estado + outbox + idempotência), então o kit nunca chama `save` (ver `IdempotencyStore`).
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
    // O TTL do DynamoDB remove com atraso: confere a expiração na leitura.
    if (!record || record.expiresAt <= this.#nowSeconds()) return undefined;
    return record;
  }

  save(): Promise<void> {
    return Promise.reject(new Error('DynamoIdempotencyStore é transacional: a gravação é feita pelo repositório.'));
  }
}
