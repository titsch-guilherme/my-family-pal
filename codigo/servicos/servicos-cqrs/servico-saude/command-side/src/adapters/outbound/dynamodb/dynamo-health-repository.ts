import { GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { AnyDoc, DocKind, DocMap, FamilyDirectory } from '../../../domain/model.ts';
import {
  ConcurrentUpdateError,
  assertFitsOneTransaction,
  type Commit,
  type HealthRepository,
  type MemberDirectory,
} from '../../../ports/health-repository.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

const isTransactionCanceled = (error: unknown): error is { CancellationReasons?: Array<{ Code?: string }> } =>
  error instanceof Error && error.name === 'TransactionCanceledException';

export const familyPk = (familyId: string) => `FAMILY#${familyId}`;
export const docSk = (kind: DocKind, id: string) => `${kind}#${id}`;

/** Stored item -> document (drops the storage attributes). */
export const fromItem = <D>(item: Record<string, unknown> | undefined): D | undefined => {
  if (!item) return undefined;
  const { PK: _pk, SK: _sk, entity: _entity, ...doc } = item;
  return doc as D;
};

/**
 * Table `mfp-<env>-servico-saude-write` (ADR-0020). Every document of a family lives in its partition:
 *   documents   PK=FAMILY#<familyId>  SK=<KIND>#<id>     (optimistic `version`)
 *   outbox      PK=FAMILY#<familyId>  SK=EVENT#<ulid>    (TTL 90 days; Streams -> EventBridge)
 *   idempotency PK=IDEMP#<userId>#<key> SK=IDEMP          (TTL 24 h)
 * A command is one `TransactWriteItems` (documents + outbox + idempotency), at most 100 items and 4 MB: a bigger
 * commit is refused before the call (the application splits big commands in batches, B6). Health data: table with
 * CMK (IaC).
 */
export class DynamoHealthRepository implements HealthRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#tableName = tableName;
    this.#now = now;
  }

  async get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: familyPk(familyId), SK: docSk(kind, id) }, ConsistentRead: true }),
    )) as { Item?: Record<string, unknown> } | undefined;
    return fromItem<DocMap[K]>(out?.Item);
  }

  async list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    const docs: DocMap[K][] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          ExpressionAttributeValues: { ':pk': familyPk(familyId), ':prefix': `${kind}#` },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Record<string, unknown>[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      for (const item of out?.Items ?? []) {
        const doc = fromItem<DocMap[K]>(item) as DocMap[K];
        if (memberId === undefined || doc.memberId === memberId) docs.push(doc);
      }
      start = out?.LastEvaluatedKey;
    } while (start);
    return docs;
  }

  async commit(commit: Commit): Promise<void> {
    assertFitsOneTransaction(commit);
    const { familyId, change, meta, idempotency } = commit;
    const table = this.#tableName;
    const pk = familyPk(familyId);
    const versionOf = (kind: DocKind, id: string) => change.expected.find((e) => e.kind === kind && e.id === id)?.version;
    const guard = (version: number | undefined) =>
      version === undefined
        ? { ConditionExpression: 'attribute_not_exists(PK)' }
        : { ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': version } };
    const now = this.#now();
    const items = [
      ...change.puts.map((doc: AnyDoc) => ({
        Put: { TableName: table, Item: { PK: pk, SK: docSk(doc.kind, doc.id), entity: doc.kind, ...doc }, ...guard(versionOf(doc.kind, doc.id)) },
      })),
      ...change.deletes.map((ref) => ({
        Delete: { TableName: table, Key: { PK: pk, SK: docSk(ref.kind, ref.id) }, ...guard(versionOf(ref.kind, ref.id)) },
      })),
      ...change.events.map((event) => ({ Put: { TableName: table, Item: toOutboxItem(toCloudEvent(event, meta), now) } })),
      ...(idempotency
        ? [
            {
              Put: {
                TableName: table,
                Item: idempotencyItem(idempotency),
                ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
                ExpressionAttributeValues: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
              },
            },
          ]
        : []),
    ];
    const idempotencyIndex = idempotency ? items.length - 1 : -1;
    const stateCount = change.puts.length + change.deletes.length;
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: items }));
    } catch (error) {
      if (isTransactionCanceled(error)) {
        const reasons = error.CancellationReasons ?? [];
        if (reasons[idempotencyIndex]?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
        if (reasons.slice(0, stateCount).some((r) => r?.Code === 'ConditionalCheckFailed')) throw new ConcurrentUpdateError();
        // Two transactions on the same item at the same moment: DynamoDB cancels one with `TransactionConflict` and no
        // condition failed. It is a concurrent change like any other, retried on fresh state (it was an unhandled 500:
        // E2E journey 05 against dev, 2026-12-14, two changes to one workout in a row).
        if (reasons.some((r) => r?.Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      }
      throw error;
    }
  }
}

/** Family projection kept by the query side's projector in the `-read` table (`FAMILY#<id>`/`DIRECTORY`). */
export class DynamoMemberDirectory implements MemberDirectory {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, readTableName: string) {
    this.#client = client;
    this.#tableName = readTableName;
  }

  async get(familyId: string): Promise<FamilyDirectory | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: familyPk(familyId), SK: 'DIRECTORY' }, ConsistentRead: true }),
    )) as { Item?: Record<string, unknown> } | undefined;
    return fromItem<FamilyDirectory>(out?.Item);
  }
}
