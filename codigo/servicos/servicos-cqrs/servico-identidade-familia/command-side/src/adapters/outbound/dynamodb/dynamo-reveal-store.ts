import { TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { RevealCommit, RevealStore } from '../../../ports/reveal-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

/** `PK=FAMILY#<familyId>`, `SK=REVEAL#<memberId>#<operatorId>` of the `-write` table, gone by the TTL once it is over. */
export class DynamoRevealStore implements RevealStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async save({ reveal, event, meta, idempotency }: RevealCommit): Promise<void> {
    const TableName = this.#table;
    const now = this.#now();
    const Item = {
      PK: `FAMILY#${reveal.familyId}`,
      SK: `REVEAL#${reveal.memberId}#${reveal.operatorId}`,
      entity: 'Reveal',
      ...reveal,
      expiresAt: Math.floor(Date.parse(reveal.revealedUntil) / 1000),
    };
    try {
      await this.#client.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              // First, so its reason is the first one of a cancelled transaction. An expired key may still be there: the TTL deletes late.
              Put: {
                TableName,
                Item: idempotencyItem(idempotency),
                ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
                ExpressionAttributeValues: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
              },
            },
            { Put: { TableName, Item } },
            { Put: { TableName, Item: toOutboxItem(event, toCloudEvent(event, meta), now) } },
          ],
        }),
      );
    } catch (error) {
      const [first] = (error as { CancellationReasons?: ReadonlyArray<{ readonly Code?: string }> }).CancellationReasons ?? [];
      if (first?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      throw error;
    }
  }
}
