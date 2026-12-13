import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { ValidationError } from '@mfp/service-kit/errors';
import { decodePageToken, encodePageToken } from '../../../application/page-token.ts';
import type { ItemPage, ItemView } from '../../../domain/item-view.ts';
import type { ItemViewRepository } from '../../../ports/item-view-repository.ts';
import type { DocumentClientLike } from './document-client.ts';

const familyKey = (familyId: string): string => `FAMILY#${familyId}`;

interface StoredView extends ItemView {
  readonly PK: string;
  readonly SK: string;
}

const toView = ({ itemId, familyId, name, quantity, createdAt, version, lastEventId }: StoredView): ItemView => ({
  itemId,
  familyId,
  name,
  quantity,
  createdAt,
  version,
  lastEventId,
});

/**
 * Table `mfp-<env>-<servico>-read` (ADR-0020): `PK=FAMILY#<familyId>`, `SK=ITEM#<itemId>`.
 * Every read is a `Query`/`Get` on a family partition; the cursor is checked against the query's family.
 */
export class DynamoItemViewRepository implements ItemViewRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async get(familyId: string, itemId: string): Promise<ItemView | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: familyKey(familyId), SK: `ITEM#${itemId}` } }),
    )) as { Item?: StoredView } | undefined;
    return out?.Item ? toView(out.Item) : undefined;
  }

  async list(familyId: string, options: { limit: number; nextToken?: string | undefined }): Promise<ItemPage> {
    let startKey: Record<string, unknown> | undefined;
    if (options.nextToken) {
      const key = decodePageToken(options.nextToken);
      // The cursor is opaque to the client, but forgeable: never accept a key from another family.
      if (!key || key.PK !== familyKey(familyId) || typeof key.SK !== 'string' || !key.SK.startsWith('ITEM#')) {
        throw new ValidationError('Invalid nextToken.');
      }
      startKey = { PK: key.PK, SK: key.SK };
    }
    const out = (await this.#client.send(
      new QueryCommand({
        TableName: this.#tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': familyKey(familyId), ':sk': 'ITEM#' },
        Limit: options.limit,
        ...(startKey ? { ExclusiveStartKey: startKey } : {}),
      }),
    )) as { Items?: StoredView[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
    const items = (out?.Items ?? []).map(toView);
    return out?.LastEvaluatedKey ? { items, nextToken: encodePageToken(out.LastEvaluatedKey) } : { items };
  }

  async upsertIfNewer(view: ItemView): Promise<'applied' | 'skipped'> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#tableName,
          Item: { PK: familyKey(view.familyId), SK: `ITEM#${view.itemId}`, ...view },
          // Idempotency/order: only writes if it does not exist or if the event version is higher.
          ConditionExpression: 'attribute_not_exists(PK) OR #version < :version',
          ExpressionAttributeNames: { '#version': 'version' },
          ExpressionAttributeValues: { ':version': view.version },
        }),
      );
      return 'applied';
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return 'skipped';
      throw error;
    }
  }
}
