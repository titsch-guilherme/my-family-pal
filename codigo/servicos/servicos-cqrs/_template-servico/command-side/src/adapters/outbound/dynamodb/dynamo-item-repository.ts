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
 * Table `mfp-<env>-<servico>-write` (ADR-0020), a single `TransactWriteItems`:
 *   0. aggregate state      PK=FAMILY#<familyId>  SK=ITEM#<itemId>   (condition: does not exist)
 *   1..n. outbox            PK=FAMILY#<familyId>  SK=EVENT#<ulid>    (TTL 90 days)
 *   n+1. idempotency        PK=IDEMP#<userId>#<key> SK=IDEMP         (condition: does not exist; TTL 24 h)
 * If the idempotency key already exists, the whole transaction is cancelled (nothing is duplicated).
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
          throw new ConflictError('The item already exists.', 'item-already-exists');
        }
        // Two transactions on the same item at the same moment: DynamoDB cancels one with `TransactionConflict` and no
        // condition failed. It is a concurrent change, a 409 and not an unhandled 500 (DEC-335, as DEC-385). A service
        // that updates an aggregate maps it to its concurrent-update error and retries on fresh state.
        if (reasons.some((r) => r?.Code === 'TransactionConflict')) {
          throw new ConflictError('Another change happened at the same time; try again.', 'concurrent-update');
        }
      }
      throw error;
    }
  }
}
