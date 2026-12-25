import { describe, expect, it } from 'vitest';
import { DynamoCatalogBatches } from '../src/adapters/outbound/dynamodb/dynamo-catalog-batches.ts';
import { MemoryCatalogBatches } from '../src/adapters/outbound/memory/memory-catalog-batches.ts';
import type { StoredBatch, StoredLine } from '../src/domain/catalog-batch.ts';
import { NOW, makeManagement } from './management-helpers.ts';

const ago = (days: number) => new Date(NOW.getTime() - days * 24 * 60 * 60_000).toISOString();
const author = (at: string, reason = 'Revisão de dezembro') => ({ operatorName: 'Caio', channel: 'api' as const, reason, at });
const batch = (number: number, over: Partial<StoredBatch> = {}): StoredBatch => ({
  batchId: `L-${String(number).padStart(4, '0')}`, kind: 'change', state: 'preview-ready', submitted: author(ago(0.1)), fileName: 'nutrientes.csv', operations: ['update'],
  done: 3, total: 3, counts: { lines: 3, valid: 2, invalid: 1, created: 0, updated: 2, unchanged: 0, applied: 0, skipped: 0 }, failure: null,
  previewExpiresAt: ago(-0.9), applied: null, finishedAt: null, undoOf: null, undoneBy: null, reportBytes: 900, ...over,
});
const line = (number: number, result: StoredLine['result']): StoredLine => ({ line: number, op: 'update', baseFoodId: `f${number}`, barcode: null, name: `Item ${number}`, result, errors: result === 'invalid' ? [{ code: 'negative', field: 'values.kcal' }] : [], changes: [{ field: 'name', before: 'a', after: 'b' }] });
const makeBatches = (batches: StoredBatch[], lines: Record<string, StoredLine[]> = {}) => makeManagement([], {}, undefined, new MemoryCatalogBatches(batches, lines));

describe('RF-BKO-CATBASE-008 C02: lista de lotes', () => {
  it('mostra quem enviou, quando, canal, estado e resumo, do mais novo, dos últimos 30 dias', async () => {
    const { query } = makeBatches([
      batch(41, { submitted: author(ago(31)) }),
      batch(42, { state: 'applied', applied: author(ago(2), 'Atualização'), finishedAt: ago(2), undoneBy: 'L-0044' }),
      batch(43, { state: 'applied', applied: author(ago(2), 'Atualização'), finishedAt: ago(2) }),
      batch(44, { kind: 'undo', state: 'applied', undoOf: 'L-0042', finishedAt: ago(1) }),
      batch(45, { previewExpiresAt: ago(0) }),
      batch(46, { state: 'failed', failure: { code: 'missing-column', field: 'barcode' } }),
    ]);
    const { body } = await query('AdminListCatalogBatches', {});
    expect(body.items.map(({ batchId, state, undoUntil }: Record<string, unknown>) => [batchId, state, undoUntil])).toEqual([
      ['L-0046', 'failed', null],
      ['L-0045', 'preview-expired', null],
      ['L-0044', 'applied', null],
      ['L-0043', 'applied', ago(-28)],
      ['L-0042', 'applied', null],
    ]);
    expect(body.items[3]).toMatchObject({ submittedBy: 'Caio', channel: 'api', reason: 'Atualização', operations: ['update'], counts: { lines: 3 } });
    expect(body.nextCursor).toBeNull();
    expect((await query('AdminListCatalogBatches', { state: 'preview-expired' })).body.items).toHaveLength(1);
  });

  it('pagina de 50 em 50, também com filtro', async () => {
    const { query } = makeBatches(Array.from({ length: 120 }, (_, i) => batch(i + 1, i % 2 === 0 ? { state: 'applying' } : {})));
    const all: string[] = [];
    let cursor: string | undefined;
    do {
      const { body } = await query('AdminListCatalogBatches', { state: 'applying', ...(cursor ? { cursor } : {}) });
      all.push(...body.items.map(({ batchId }: { batchId: string }) => batchId));
      cursor = body.nextCursor ?? undefined;
    } while (cursor);
    expect(all).toHaveLength(60);
    expect(new Set(all).size).toBe(60);
    expect((await query('AdminListCatalogBatches', { cursor: 'x' })).status).toBe(400);
  });
});

describe('RF-BKO-CATBASE-002 e -003: um lote e as linhas dele', () => {
  it('mostra o andamento, as linhas com filtro e o relatório para baixar', async () => {
    const lines = Array.from({ length: 150 }, (_, i) => line(i + 1, i === 2 ? 'invalid' : 'valid'));
    const { query, trail } = makeBatches([batch(43)], { 'L-0043': lines });
    const first = (await query('AdminGetCatalogBatch', { batchId: 'L-0043', lines: 'all' })).body;
    expect(first.lines).toHaveLength(100);
    expect(first.batch).toMatchObject({ state: 'preview-ready', progress: { done: 3, total: 3 }, report: { url: 'https://reports.local/L-0043/preview.csv', fileName: 'L-0043-previa.csv', sizeBytes: 900 } });
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0043', lines: 'all', cursor: first.nextCursor })).body).toMatchObject({ lines: { length: 50 }, nextCursor: null });
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0043', lines: 'invalid' })).body.lines).toMatchObject([{ line: 3, errors: [{ code: 'negative' }] }]);
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0043', lines: 'invalid', cursor: first.nextCursor })).status).toBe(400);
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0043' })).body.lines).toEqual([]);
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-9999' })).status).toBe(404);
    expect(trail[0]).toMatchObject({ target: { type: 'batch', id: 'L-0043' } });
  });

  it('não oferece o relatório depois de 30 dias, nem linhas de uma prévia pela metade', async () => {
    const { query } = makeBatches([batch(1, { state: 'applied', finishedAt: ago(30) }), batch(2, { state: 'validating', previewExpiresAt: null, reportBytes: null })], { 'L-0002': [line(1, 'valid')] });
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0001' })).body.batch).toMatchObject({ report: null, undoUntil: null });
    expect((await query('AdminGetCatalogBatch', { batchId: 'L-0002', lines: 'all' })).body).toMatchObject({ lines: [], batch: { report: null } });
  });
});

describe('DynamoCatalogBatches', () => {
  it('só acha o lote pelo id inteiro', async () => {
    const store = new DynamoCatalogBatches({ send: async () => ({ Item: { batch: batch(43) } }) }, 't');
    expect((await store.get('L-0043'))?.batchId).toBe('L-0043');
    expect(await store.get('43')).toBeUndefined();
  });

  it('lê os lotes do mais novo, e as linhas até completar a página do filtro', async () => {
    const answers = [
      { Items: [{ batch: batch(43) }] },
      { Items: [{ index: 2, line: line(3, 'invalid') }], LastEvaluatedKey: { PK: 'p', SK: 's' } },
      { Items: [{ index: 9, line: line(10, 'invalid') }] },
    ];
    const sent: Record<string, unknown>[] = [];
    const store = new DynamoCatalogBatches({ send: async (command) => answers[sent.push((command as { input: Record<string, unknown> }).input) - 1] }, 't');
    expect(await store.list({ before: 'L-0044', limit: 50 })).toHaveLength(1);
    expect(sent[0]).toMatchObject({ ScanIndexForward: false, ExclusiveStartKey: { PK: 'CATALOG#batches', SK: 'BATCH#00000044' } });
    expect(await store.lines('L-0043', { from: 0, limit: 1, results: ['invalid'] })).toMatchObject({ lines: [{ line: 3 }], next: 9 });
    expect(sent[1]).toMatchObject({ FilterExpression: '#line.#result IN (:r0)', ExpressionAttributeValues: { ':pk': 'CATALOG#batch#L-0043', ':r0': 'invalid' } });
  });
});
