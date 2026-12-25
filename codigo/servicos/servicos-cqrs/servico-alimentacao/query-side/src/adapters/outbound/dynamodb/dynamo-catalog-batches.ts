import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { StoredBatch, StoredLine } from '../../../domain/catalog-batch.ts';
import type { CatalogBatches } from '../../../ports/catalog-batches.ts';
import type { DocumentClientLike } from './document-client.ts';

const BATCHES_PK = 'CATALOG#batches';
const batchSk = (batchId: string): string => `BATCH#${batchId.replace(/^L-/, '').padStart(8, '0')}`;
const lineSk = (index: number): string => `LINE#${String(index).padStart(5, '0')}`;
const LINE_FIELDS = ['line', 'op', 'baseFoodId', 'barcode', 'name', 'result', 'errors', 'changes'];

/** The batches as the command side writes them in the write table: an operator sees the progress as it happens. */
export class DynamoCatalogBatches implements CatalogBatches {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
  }

  async list({ before, limit }: Parameters<CatalogBatches['list']>[0]): Promise<ReadonlyArray<StoredBatch>> {
    const page = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk AND SK BETWEEN :first AND :last',
        ExpressionAttributeValues: { ':pk': BATCHES_PK, ':first': batchSk('0'), ':last': batchSk('99999999') },
        ...(before === undefined ? {} : { ExclusiveStartKey: { PK: BATCHES_PK, SK: batchSk(before) } }),
        ScanIndexForward: false,
        ConsistentRead: true,
        Limit: limit,
      }),
    )) as { Items?: { batch: StoredBatch }[] };
    return (page.Items ?? []).map(({ batch }) => batch);
  }

  async get(batchId: string): Promise<StoredBatch | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: BATCHES_PK, SK: batchSk(batchId) }, ConsistentRead: true }))) as { Item?: { batch: StoredBatch } } | undefined;
    // `43` gives the key of `L-0043`, but the lines are under the whole id.
    return out?.Item?.batch.batchId === batchId ? out.Item.batch : undefined;
  }

  async lines(batchId: string, { from, limit, results }: Parameters<CatalogBatches['lines']>[1]): ReturnType<CatalogBatches['lines']> {
    const found: { index: number; line: StoredLine }[] = [];
    const wanted = results?.map((result, i) => [`:r${i}`, result] as const);
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND SK >= :from',
          ExpressionAttributeValues: { ':pk': `CATALOG#batch#${batchId}`, ':from': lineSk(from), ...Object.fromEntries(wanted ?? []) },
          // Without what applying the line writes, which is most of it.
          ProjectionExpression: ['#index', ...LINE_FIELDS.map((field) => `#line.#${field}`)].join(', '),
          ExpressionAttributeNames: Object.fromEntries(['index', ...LINE_FIELDS].map((name) => [`#${name}`, name])),
          ...(wanted ? { FilterExpression: `#line.#result IN (${wanted.map(([name]) => name).join(', ')})` } : {}),
          ConsistentRead: true,
          ExclusiveStartKey: start,
          ...(wanted ? {} : { Limit: limit + 1 }),
        }),
      )) as { Items?: { index: number; line: StoredLine }[]; LastEvaluatedKey?: Record<string, unknown> };
      found.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start && found.length <= limit);
    return { lines: found.slice(0, limit).map(({ line }) => line), next: found[limit]?.index };
  }
}
