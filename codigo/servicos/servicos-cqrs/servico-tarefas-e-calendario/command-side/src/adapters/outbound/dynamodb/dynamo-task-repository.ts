import { TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { copySks, DUE_REMINDERS_PK, dueReminderSk, familyPk, mainSk, type FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { DynamoTaskReader, itemOf, readDirectory, type DocumentClientLike } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { ConcurrentUpdateError, type Commit, type MemberDirectory, type TaskRepository } from '../../../ports/task-repository.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

/** The document is still the one the command read. */
const asRead = (version: number | undefined) =>
  version === undefined ? { ConditionExpression: 'attribute_not_exists(PK)' } : { ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': version } };

const isTransactionCanceled = (error: unknown): error is { CancellationReasons?: Array<{ Code?: string }> } =>
  error instanceof Error && error.name === 'TransactionCanceledException';

/**
 * Table `mfp-<env>-servico-tarefas-e-calendario-write` (ADR-0020). Documents in the partition of the family, with an
 * optimistic `version` and the copies of `layout.ts`; outbox `EVENT#<ulid>` (TTL 90 days, Streams -> EventBridge);
 * idempotency `IDEMP#<userId>#<key>` (TTL 24 h). A command is one `TransactWriteItems`.
 */
export class DynamoTaskRepository extends DynamoTaskReader implements TaskRepository {
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, table: string, now: () => Date = () => new Date()) {
    super(client, table, { consistent: true });
    this.#now = now;
  }

  async commit({ familyId, change, meta, idempotency }: Commit): Promise<void> {
    const TableName = this.table;
    const PK = familyPk(familyId);
    const now = this.#now();
    const mains = change.puts.map(({ doc, before }) => ({
      Put: {
        TableName,
        Item: itemOf(doc, mainSk(doc.kind, doc.id)),
        ...asRead(before?.version),
      },
    }));
    const checks = change.unchanged.map(({ kind, id, version }) => ({ ConditionCheck: { TableName, Key: { PK, SK: mainSk(kind, id) }, ...asRead(version) } }));
    const copies = change.puts.flatMap(({ doc, before }) => {
      const sks = copySks(doc);
      return [
        ...sks.map((sk) => ({ Put: { TableName, Item: itemOf(doc, sk) } })),
        ...(before ? copySks(before) : []).filter((sk) => !sks.includes(sk)).map((SK) => ({ Delete: { TableName, Key: { PK, SK } } })),
      ];
    });
    const dues = change.puts.flatMap(({ doc, before }) => {
      if (doc.kind !== 'REMINDERS') return [];
      const [next, last] = [dueReminderSk(doc), before?.kind === 'REMINDERS' ? dueReminderSk(before) : undefined];
      return [
        ...(next ? [{ Put: { TableName, Item: { PK: DUE_REMINDERS_PK, SK: next, entity: 'ReminderDue', familyId, planId: doc.id } } }] : []),
        ...(last && last !== next ? [{ Delete: { TableName, Key: { PK: DUE_REMINDERS_PK, SK: last } } }] : []),
      ];
    });
    const events = change.events.map((event) => ({ Put: { TableName, Item: toOutboxItem(toCloudEvent(event, meta), now) } }));
    const request = idempotency && {
      Put: {
        TableName,
        Item: idempotencyItem(idempotency),
        ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
        ExpressionAttributeValues: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
      },
    };
    try {
      await this.client.send(new TransactWriteCommand({ TransactItems: [...(request ? [request] : []), ...mains, ...checks, ...copies, ...dues, ...events] }));
    } catch (error) {
      if (isTransactionCanceled(error)) {
        const [first, ...rest] = error.CancellationReasons ?? [];
        if (request && first?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
        // `TransactionConflict`: two transactions on the same item at the same moment, a concurrent change like any other.
        if ([first, ...rest].some((r) => r?.Code === 'ConditionalCheckFailed' || r?.Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      }
      throw error;
    }
  }
}

/** Family projection kept by the query side's projector in the `-read` table. */
export class DynamoMemberDirectory implements MemberDirectory {
  readonly #client: DocumentClientLike;
  readonly #readTable: string;

  constructor(client: DocumentClientLike, readTable: string) {
    this.#client = client;
    this.#readTable = readTable;
  }

  async get(familyId: string): Promise<FamilyDirectory | undefined> {
    return (await readDirectory(this.#client, this.#readTable, familyId))?.directory;
  }
}
