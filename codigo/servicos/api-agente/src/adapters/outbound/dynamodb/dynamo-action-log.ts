import { GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { ActionRecord } from '../../../domain/action-record.ts';
import type { ActionLog, ActionScope } from '../../../ports/action-log.ts';
import type { DocumentClientLike } from './document-client.ts';

/** RN-IA-LIMITES-010 and ADR-0014: longer than what the person sees. */
const RETENTION_SECONDS = 365 * 24 * 60 * 60;

const PAGE = 50;

const keyOf = (scope: ActionScope, kind: ActionRecord['kind']): string => {
  const owner = 'userId' in scope ? `USER#${scope.userId}` : `FAMILY#${scope.familyId}#MEMBER#${scope.memberId}`;
  return `${owner}#${kind === 'change' ? 'ACTIONS' : 'LOOKUPS'}`;
};

type Stored = ActionRecord & { readonly PK: string; readonly SK: string; readonly ttl: number };

const recordOf = ({ PK: _pk, SK: _sk, ttl: _ttl, ...record }: Stored): ActionRecord => record;

/**
 * Same table of the conversations, in partitions of its own: `PK=USER#<userId>#ACTIONS` and, when it is about someone,
 * also `PK=FAMILY#<familyId>#MEMBER#<memberId>#ACTIONS`; `SK=<actionId>` (time order); `ttl`. Reads of the data of
 * someone else are in `...#LOOKUPS`, which no screen lists.
 */
export class DynamoActionLog implements ActionLog {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  write(record: ActionRecord): Promise<void> {
    return this.#put(record);
  }

  async writeOnce(record: ActionRecord): Promise<void> {
    await this.#put(record, 'attribute_not_exists(PK)').catch((error: unknown) => {
      const { name, CancellationReasons = [] } = error as { readonly name?: string; readonly CancellationReasons?: ReadonlyArray<{ readonly Code?: string }> };
      if (name !== 'TransactionCanceledException' || !CancellationReasons.some(({ Code }) => Code === 'ConditionalCheckFailed')) throw error;
    });
  }

  async #put(record: ActionRecord, condition?: string): Promise<void> {
    const { actionId, userId, familyId, targetMemberId, kind } = record;
    const ttl = Math.floor(Date.parse(record.occurredAt) / 1000) + RETENTION_SECONDS;
    const scopes: ActionScope[] = [{ userId }, ...(targetMemberId ? [{ familyId, memberId: targetMemberId }] : [])];
    await this.#client.send(
      new TransactWriteCommand({
        TransactItems: scopes.map((scope) => ({ Put: { TableName: this.#tableName, Item: { PK: keyOf(scope, kind), SK: actionId, ...record, ttl }, ...(condition ? { ConditionExpression: condition } : {}) } })),
      }),
    );
  }

  async find(userId: string, actionId: string): Promise<ActionRecord | undefined> {
    const Key = { PK: keyOf({ userId }, 'change'), SK: actionId };
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#tableName, Key, ConsistentRead: true }))) as { Item?: Stored };
    return Item && recordOf(Item);
  }

  async list(scope: ActionScope, { after, before, limit }: { after: string; before?: string; limit: number }): Promise<readonly ActionRecord[]> {
    const PK = keyOf(scope, 'change');
    const records: ActionRecord[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: before === undefined ? 'PK = :pk' : 'PK = :pk AND SK < :before',
          ExpressionAttributeValues: { ':pk': PK, ...(before === undefined ? {} : { ':before': before }) },
          ConsistentRead: true,
          ScanIndexForward: false,
          Limit: PAGE,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Stored[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const record of (page.Items ?? []).map(recordOf)) {
        if (record.occurredAt <= after) return records;
        if (record.outcome && record.summary) records.push(record);
        if (records.length === limit) return records;
      }
      start = page.LastEvaluatedKey;
    } while (start);
    return records;
  }
}
