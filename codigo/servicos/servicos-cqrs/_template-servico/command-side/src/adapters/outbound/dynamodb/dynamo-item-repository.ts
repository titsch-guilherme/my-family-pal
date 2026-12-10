import { TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { ConflictError, DuplicateRequestError } from '@mfp/service-kit/errors';
import type { CreateItemCommit, ItemRepository } from '../../../ports/item-repository.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

interface CancellationReason {
  readonly Code?: string;
}

const isTransactionCanceled = (error: unknown): error is { CancellationReasons?: CancellationReason[] } =>
  error instanceof Error && error.name === 'TransactionCanceledException';

/**
 * Tabela `mfp-<env>-<servico>-write` (ADR-0020), uma única `TransactWriteItems`:
 *   0. estado do agregado   PK=FAMILY#<familyId>  SK=ITEM#<itemId>   (condição: não existe)
 *   1..n. outbox            PK=FAMILY#<familyId>  SK=EVENT#<ulid>    (TTL 90 dias)
 *   n+1. idempotência       PK=IDEMP#<userId>#<key> SK=IDEMP         (condição: não existe; TTL 24 h)
 * Se a chave de idempotência já existe, a transação inteira é cancelada (nada é duplicado).
 */
export class DynamoItemRepository implements ItemRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#tableName = tableName;
    this.#now = now;
  }

  async create(commit: CreateItemCommit): Promise<void> {
    const { item } = commit;
    const table = this.#tableName;
    const now = this.#now();
    const outbox = commit.events.map((event) => toOutboxItem(toCloudEvent(event, commit.meta), now));

    const transactItems = [
      {
        Put: {
          TableName: table,
          Item: { PK: `FAMILY#${item.familyId}`, SK: `ITEM#${item.itemId}`, entity: 'Item', ...item },
          ConditionExpression: 'attribute_not_exists(PK)',
        },
      },
      ...outbox.map((Item) => ({ Put: { TableName: table, Item } })),
      {
        Put: {
          TableName: table,
          Item: idempotencyItem(commit.idempotency),
          // An expired key may still be in the table (DynamoDB TTL deletes late): the read ignores it, so the write takes it over.
          ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
          ExpressionAttributeValues: { ':nowSeconds': Math.floor(Date.now() / 1000) },
        },
      },
    ];
    const idempotencyIndex = transactItems.length - 1;

    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: transactItems }));
    } catch (error) {
      if (isTransactionCanceled(error)) {
        const reasons = error.CancellationReasons ?? [];
        if (reasons[idempotencyIndex]?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
        if (reasons[0]?.Code === 'ConditionalCheckFailed') {
          throw new ConflictError('O item já existe.', 'item-already-exists');
        }
      }
      throw error;
    }
  }
}
