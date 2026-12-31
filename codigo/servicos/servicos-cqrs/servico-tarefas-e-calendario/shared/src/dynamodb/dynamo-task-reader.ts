import { BatchGetCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { askedRange, dayRange, eventRanges, familyPk, mainSk } from '../layout.ts';
import type { AnyDoc, CalendarConnection, CalendarEvent, DocKind, DocMap, FamilyDirectory, Reward, RewardRequest, StarBalance, StarEntry, TaskMark, TaskSeries, TaskTemplate } from '../model.ts';
import type { StatementPage, TaskReader } from '../window.ts';
import type { DocumentClientLike } from './document-client.ts';

type Item = Record<string, unknown>;
const BATCH = 100;
const MAX_ATTEMPTS = 5;

/** Stored item -> document (without the storage attributes). */
export const fromItem = <D>(item: Item | undefined): D | undefined => {
  if (!item) return undefined;
  const { PK: _pk, SK: _sk, entity: _entity, directoryVersion: _dv, ...doc } = item;
  return doc as D;
};

/** Items of a document: the main one and its copies (`layout.ts`). */
export const itemOf = (doc: AnyDoc, sk: string): Item => ({ PK: familyPk(doc.familyId), SK: sk, entity: doc.kind, ...doc });

/** Reads tasks and marks from either table of the service: consistent in `-write`, eventual in `-read`. */
export class DynamoTaskReader implements TaskReader {
  protected readonly client: DocumentClientLike;
  protected readonly table: string;
  readonly #consistent: boolean;

  constructor(client: DocumentClientLike, table: string, options: { readonly consistent: boolean }) {
    this.client = client;
    this.table = table;
    this.#consistent = options.consistent;
  }

  async get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    const out = (await this.client.send(
      new GetCommand({ TableName: this.table, Key: { PK: familyPk(familyId), SK: mainSk(kind, id) }, ConsistentRead: this.#consistent }),
    )) as { Item?: Item } | undefined;
    return fromItem<DocMap[K]>(out?.Item);
  }

  activeTasks(familyId: string): Promise<TaskSeries[]> {
    return this.#query<TaskSeries>(familyId, 'begins_with(SK, :from)', { ':from': 'OPEN#' });
  }

  everyTask(familyId: string): Promise<TaskSeries[]> {
    return this.#query<TaskSeries>(familyId, 'begins_with(SK, :from)', { ':from': mainSk('TASK', '') });
  }

  tasks(familyId: string, ids: ReadonlyArray<string>): Promise<TaskSeries[]> {
    return this.#batch<TaskSeries>(familyId, ids.map((id) => mainSk('TASK', id)));
  }

  async marksBetween(familyId: string, from: string, to: string): Promise<TaskMark[]> {
    const pages = await Promise.all(
      (['MARK', 'SHOWN'] as const).map((prefix) => {
        const [low, high] = dayRange(prefix, from, to);
        return this.#query<TaskMark>(familyId, 'SK BETWEEN :from AND :to', { ':from': low, ':to': high });
      }),
    );
    return pages.flat();
  }

  marks(familyId: string, keys: ReadonlyArray<string>): Promise<TaskMark[]> {
    return this.#batch<TaskMark>(familyId, keys.map((key) => mainSk('MARK', key)));
  }

  async templates(familyId: string): Promise<TaskTemplate[]> {
    return (await this.#query<TaskTemplate>(familyId, 'begins_with(SK, :from)', { ':from': 'TEMPLATE#' })).filter((t) => !t.deleted);
  }

  balances(familyId: string): Promise<StarBalance[]> {
    return this.#query<StarBalance>(familyId, 'begins_with(SK, :from)', { ':from': 'BALANCE#' });
  }

  async statement(familyId: string, { memberId, limit, after }: StatementPage): Promise<StarEntry[]> {
    const lines: StarEntry[] = [];
    let start: Item | undefined = after === undefined ? undefined : { PK: familyPk(familyId), SK: mainSk('STAR', after) };
    do {
      const out = (await this.client.send(
        new QueryCommand({
          TableName: this.table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :from)',
          ExpressionAttributeValues: { ':pk': familyPk(familyId), ':from': mainSk('STAR', `${memberId}~`) },
          ConsistentRead: this.#consistent,
          ScanIndexForward: false,
          Limit: limit - lines.length,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Item } | undefined;
      lines.push(...(out?.Items ?? []).map((item) => fromItem<StarEntry>(item) as StarEntry));
      start = out?.LastEvaluatedKey;
    } while (start && lines.length < limit);
    return lines;
  }

  async rewards(familyId: string): Promise<Reward[]> {
    return (await this.#query<Reward>(familyId, 'begins_with(SK, :from)', { ':from': 'REWARD#' })).filter((r) => !r.deleted);
  }

  requests(familyId: string, declinedSince: string): Promise<RewardRequest[]> {
    const [low, high] = askedRange(declinedSince);
    return this.#query<RewardRequest>(familyId, 'SK BETWEEN :from AND :to', { ':from': low, ':to': high });
  }

  async events(familyId: string, from: string, to: string): Promise<CalendarEvent[]> {
    const ranges = eventRanges(from, to).map(([low, high]) => this.#query<CalendarEvent>(familyId, 'SK BETWEEN :from AND :to', { ':from': low, ':to': high }));
    return (await Promise.all(ranges)).flat();
  }

  async connections(familyId: string): Promise<CalendarConnection[]> {
    return (await this.#query<CalendarConnection>(familyId, 'begins_with(SK, :from)', { ':from': 'CONNECTION#' })).filter((c) => !c.deleted);
  }

  async #query<D>(familyId: string, condition: string, values: Item): Promise<D[]> {
    const docs: D[] = [];
    let start: Item | undefined;
    do {
      const out = (await this.client.send(
        new QueryCommand({
          TableName: this.table,
          KeyConditionExpression: `PK = :pk AND ${condition}`,
          ExpressionAttributeValues: { ':pk': familyPk(familyId), ...values },
          ConsistentRead: this.#consistent,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Item } | undefined;
      docs.push(...(out?.Items ?? []).map((item) => fromItem<D>(item) as D));
      start = out?.LastEvaluatedKey;
    } while (start);
    return docs;
  }

  async #batch<D>(familyId: string, sortKeys: ReadonlyArray<string>): Promise<D[]> {
    const unique = [...new Set(sortKeys)];
    const chunks = Array.from({ length: Math.ceil(unique.length / BATCH) }, (_, i) => unique.slice(i * BATCH, (i + 1) * BATCH));
    return (await Promise.all(chunks.map((chunk) => this.#chunk<D>(familyId, chunk)))).flat();
  }

  async #chunk<D>(familyId: string, sortKeys: ReadonlyArray<string>): Promise<D[]> {
    const docs: D[] = [];
    let keys: Item[] = sortKeys.map((SK) => ({ PK: familyPk(familyId), SK }));
    for (let attempt = 1; keys.length > 0; attempt += 1) {
      // Throttled keys come back in `UnprocessedKeys`; giving up silently would show a done task as not done.
      if (attempt > MAX_ATTEMPTS) throw new Error('BatchGetItem left unprocessed keys.');
      if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt));
      const out = (await this.client.send(
        new BatchGetCommand({ RequestItems: { [this.table]: { Keys: keys, ConsistentRead: this.#consistent } } }),
      )) as { Responses?: Record<string, Item[]>; UnprocessedKeys?: Record<string, { Keys?: Item[] }> } | undefined;
      docs.push(...(out?.Responses?.[this.table] ?? []).map((item) => fromItem<D>(item) as D));
      keys = out?.UnprocessedKeys?.[this.table]?.Keys ?? [];
    }
    return docs;
  }
}

/** Projection of the family kept by the projector in the `-read` table (`FAMILY#<id>`/`DIRECTORY`). */
export const readDirectory = async (client: DocumentClientLike, readTable: string, familyId: string): Promise<{ directory: FamilyDirectory; version: number } | undefined> => {
  const out = (await client.send(new GetCommand({ TableName: readTable, Key: { PK: familyPk(familyId), SK: 'DIRECTORY' }, ConsistentRead: true }))) as { Item?: Item } | undefined;
  if (!out?.Item) return undefined;
  return { directory: fromItem<FamilyDirectory>(out.Item) as FamilyDirectory, version: Number(out.Item.directoryVersion ?? 0) };
};
