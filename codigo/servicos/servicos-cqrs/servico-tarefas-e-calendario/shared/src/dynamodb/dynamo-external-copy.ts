import { BatchWriteCommand, DeleteCommand, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { copyRanges, externalId, placeOf, type CopyRef, type CopyStatus, type ExternalCopy, type ExternalEvent, type SyncState } from '../connections.ts';
import { familyPk } from '../layout.ts';
import type { DocumentClientLike } from './document-client.ts';

type Item = Record<string, unknown>;
const BATCH = 25;
const PARALLEL = 4;
const MAX_ATTEMPTS = 6;
/** Every calendar with its next time: read whole by the sweep. */
const DUE_PK = 'SYNC';

const copyPk = ({ familyId, calendarId }: CopyRef): string => `EXTCAL#${familyId}#${calendarId}`;
const stateSk = (calendarId: string): string => `COPY#${calendarId}`;
const dueSk = ({ familyId, calendarId }: CopyRef): string => `${familyId}#${calendarId}`;

const eventOf = (item: Item): ExternalEvent => {
  const { id, title, when, location, notes, recurring } = item as unknown as ExternalEvent;
  return { id, title, when, location, notes, recurring };
};
const stateOf = (item: Item): SyncState => {
  const { PK: _pk, SK: _sk, entity: _entity, ...state } = item;
  return state as unknown as SyncState;
};

/**
 * The copy of the connected calendars, in the `-read` table (ADR-0088). Events: a partition per calendar, by day. State:
 * `COPY#<calendarId>` in the partition of the family. What the sweep looks for: partition `SYNC`.
 */
export class DynamoExternalCopy implements ExternalCopy {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, readTable: string) {
    this.#client = client;
    this.#table = readTable;
  }

  statuses(familyId: string): Promise<CopyStatus[]> {
    return this.#query(familyPk(familyId), 'begins_with(SK, :from)', { ':from': 'COPY#' }).then((items) => items.map(stateOf));
  }

  async events(familyId: string, calendarId: string, from: string, to: string): Promise<ExternalEvent[]> {
    const pk = copyPk({ familyId, calendarId });
    const pages = await Promise.all(copyRanges(from, to).map(([low, high]) => this.#query(pk, 'SK BETWEEN :from AND :to', { ':from': low, ':to': high })));
    return pages.flat().map(eventOf);
  }

  async event(familyId: string, eventId: string): Promise<ExternalEvent | undefined> {
    const place = placeOf(eventId);
    if (!place) return undefined;
    const item = await this.#get(copyPk({ familyId, calendarId: place.calendarId }), place.sk);
    return item && eventOf(item);
  }

  async state({ familyId, calendarId }: CopyRef): Promise<SyncState | undefined> {
    const item = await this.#get(familyPk(familyId), stateSk(calendarId));
    return item && stateOf(item);
  }

  async putState(ref: CopyRef, state: SyncState): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: familyPk(ref.familyId), SK: stateSk(ref.calendarId), entity: 'CalendarCopy', ...state } }));
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: DUE_PK, SK: dueSk(ref), entity: 'CalendarDue', ...ref, nextAt: state.nextAt } }));
  }

  async digests(ref: CopyRef): Promise<Map<string, string>> {
    const items = await this.#query(copyPk(ref), undefined, {}, 'SK, fingerprint');
    return new Map(items.map((item) => [String(item.SK), String(item.fingerprint)]));
  }

  async write(ref: CopyRef, puts: Parameters<ExternalCopy['write']>[1], deletes: ReadonlyArray<string>): Promise<void> {
    const PK = copyPk(ref);
    const requests: Item[] = [
      ...puts.map(({ sk, event, digest }) => ({ PutRequest: { Item: { PK, SK: sk, entity: 'ExternalEvent', ...event, id: externalId(ref.calendarId, sk), fingerprint: digest } } })),
      ...deletes.map((SK) => ({ DeleteRequest: { Key: { PK, SK } } })),
    ];
    const batches = Array.from({ length: Math.ceil(requests.length / BATCH) }, (_, i) => requests.slice(i * BATCH, (i + 1) * BATCH));
    for (let i = 0; i < batches.length; i += PARALLEL) await Promise.all(batches.slice(i, i + PARALLEL).map((batch) => this.#batch(batch)));
  }

  async forget(ref: CopyRef): Promise<void> {
    await this.write(ref, [], [...(await this.digests(ref)).keys()]);
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: familyPk(ref.familyId), SK: stateSk(ref.calendarId) } }));
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: DUE_PK, SK: dueSk(ref) } }));
  }

  async due(now: Date): Promise<CopyRef[]> {
    const items = await this.#query(DUE_PK);
    const at = now.toISOString();
    return items.flatMap(({ familyId, calendarId, nextAt }) => (String(nextAt) <= at ? [{ familyId: String(familyId), calendarId: String(calendarId) }] : []));
  }

  async #get(PK: string, SK: string): Promise<Item | undefined> {
    return ((await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK, SK }, ConsistentRead: true }))) as { Item?: Item } | undefined)?.Item;
  }

  async #query(pk: string, condition?: string, values: Item = {}, projection?: string): Promise<Item[]> {
    const items: Item[] = [];
    let start: Item | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: condition ? `PK = :pk AND ${condition}` : 'PK = :pk',
          ExpressionAttributeValues: { ':pk': pk, ...values },
          ...(projection ? { ProjectionExpression: projection } : {}),
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Item } | undefined;
      items.push(...(out?.Items ?? []));
      start = out?.LastEvaluatedKey;
    } while (start);
    return items;
  }

  async #batch(requests: ReadonlyArray<Item>): Promise<void> {
    let left = requests;
    for (let attempt = 1; left.length > 0; attempt += 1) {
      if (attempt > MAX_ATTEMPTS) throw new Error('BatchWriteItem left unprocessed items.');
      if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt));
      const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#table]: [...left] } as never }))) as { UnprocessedItems?: Record<string, Item[]> } | undefined;
      left = out?.UnprocessedItems?.[this.#table] ?? [];
    }
  }
}
