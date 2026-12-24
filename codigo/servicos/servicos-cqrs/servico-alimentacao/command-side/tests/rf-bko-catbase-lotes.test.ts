import { describe, expect, it, vi } from 'vitest';
import { SLICE } from '../src/application/catalog-batch-worker.ts';
import { UNDO_TTL_MS } from '../src/domain/catalog-batch.ts';
import { ConcurrentUpdateError } from '../src/ports/write-store.ts';
import { JUICE, REASON, YOGURT, makeManagement } from './management-helpers.ts';

const NEW_ITEM = { op: 'create', origin: 'team', barcode: '7890000000017', fields: { name: 'Tofu firme', state: 'solid', values: { kcal: 76, proteinG: 8, carbsG: 1.9, fatG: 4.8 } } };
const protein = (proteinG: number) => ({ values: { kcal: 61, proteinG, carbsG: 4.7, fatG: 3.3 } });
const csv = (...rows: string[]) => new TextEncoder().encode(rows.join('\r\n'));

const makeBatches = () => {
  const management = makeManagement();
  const { command, files, drain, batches } = management;
  const linesOf = async (batchId: string) => (await batches.lines(batchId, 0, 10_000)).map(({ line }) => line);
  const submit = async (lines: ReadonlyArray<object>) => {
    const { status, body } = await command('caio', 'AdminSubmitCatalogBatch', { lines, reason: REASON });
    expect(status, JSON.stringify(body)).toBe(200);
    await drain();
    return body.result?.batchId as string;
  };
  const upload = async (bytes: Uint8Array, contentType = 'text/csv') => {
    const { body } = await command('caio', 'AdminCreateCatalogBatchUpload', { fileName: 'nutrientes.csv', contentType, sizeBytes: Math.max(1, Math.min(bytes.byteLength, 20_971_520)) });
    const uploadId = body.result?.uploadId as string;
    files.uploads.set(uploadId, bytes);
    const submitted = await command('caio', 'AdminSubmitCatalogBatch', { uploadId, reason: REASON });
    await drain();
    return submitted.body.result?.batchId as string;
  };
  const apply = async (batchId: string) => {
    const answer = await command('caio', 'AdminApplyCatalogBatch', { batchId, reason: { category: 'data-correction', text: 'Atualização trimestral' } });
    await drain();
    return answer;
  };
  const undo = async (batchId: string) => {
    const answer = await command('caio', 'AdminUndoCatalogBatch', { batchId, reason: REASON });
    await drain();
    return answer;
  };
  return { ...management, linesOf, submit, upload, apply, undo };
};

describe('RF-BKO-CATBASE-002: enviar um lote e ver a prévia', () => {
  it('C01: conta novas, atualizações, sem mudança e inválidas, com o motivo de cada inválida', async () => {
    const { submit, batches, linesOf } = makeBatches();
    const batchId = await submit([
      NEW_ITEM,
      { op: 'update', baseFoodId: YOGURT, fields: { brand: 'Fazenda' } },
      { op: 'update', baseFoodId: JUICE, fields: { status: 'active' } },
      { op: 'deactivate', baseFoodId: 'ali_99999' },
      { op: 'create', origin: 'team', fields: { name: 'Sem valores', state: 'solid' } },
    ]);
    expect(batchId).toBe('L-0001');
    expect(batches.batches.get(batchId)).toMatchObject({
      state: 'preview-ready',
      previewExpiresAt: '2026-12-09T12:00:00.000Z',
      operations: ['create', 'update', 'deactivate'],
      counts: { lines: 5, valid: 2, created: 1, updated: 1, unchanged: 1, invalid: 2 },
    });
    expect((await linesOf(batchId)).slice(3).map(({ errors }) => errors)).toEqual([[{ code: 'not-found', field: null }], [{ code: 'required', field: 'values' }]]);
  });

  it('C02 e C03: mostra o antes e o depois de cada campo, e o catálogo fica como estava', async () => {
    const { submit, linesOf, catalog } = makeBatches();
    const before = await catalog.find(YOGURT);
    const [line] = await linesOf(await submit([{ op: 'update', baseFoodId: YOGURT, fields: { name: 'Iogurte integral', nutrients: { sodium: 46 } } }]));
    expect(line).toMatchObject({ result: 'valid', name: 'Iogurte integral', changes: expect.arrayContaining([{ field: 'name', before: before?.item.name, after: 'Iogurte integral' }]) });
    // The nutrients the line does not name stay.
    expect(line?.changes.filter(({ field, after }) => field.startsWith('nutrients.') && after === null)).toEqual([]);
    expect(await catalog.find(YOGURT)).toEqual(before);
    expect(catalog.history).toEqual([]);
    expect(catalog.outbox).toEqual([]);
  });

  it('C04: recusa um arquivo com mais de 10.000 linhas, ou com mais de 20 MB', async () => {
    const { upload, batches } = makeBatches();
    const rows = Array.from({ length: 10_001 }, (_, i) => `verify,item-${i}`);
    const batchId = await upload(csv('op,baseFoodId', ...rows));
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'failed', failure: { code: 'too-many-lines', field: null } });
    expect(batches.batches.get(await upload(new Uint8Array(20 * 1024 * 1024 + 1).fill(97)))).toMatchObject({ failure: { code: 'file-too-large' } });
  });

  it('C05: recusa o arquivo fora do modelo e diz a coluna', async () => {
    const { upload, batches } = makeBatches();
    const failureOf = async (bytes: Uint8Array, type?: string) => batches.batches.get(await upload(bytes, type))?.failure;
    expect(await failureOf(csv('op,name', 'update,Leite'))).toEqual({ code: 'missing-column', field: 'barcode' });
    expect(await failureOf(csv('op,barcode,name', 'create,7890000000017,Leite'))).toEqual({ code: 'missing-column', field: 'origin' });
    expect(await failureOf(csv('op,barcode,preco', 'update,7890000000017,3'))).toEqual({ code: 'unknown-column', field: 'preco' });
    expect(await failureOf(csv('op,barcode', 'update,"789'))).toEqual({ code: 'unreadable-file', field: null });
    expect(await failureOf(new Uint8Array([0xff, 0xfe, 0x00]))).toEqual({ code: 'unreadable-file', field: null });
    expect(await failureOf(new TextEncoder().encode('{"op":'), 'application/x-ndjson')).toEqual({ code: 'unreadable-file', field: null });
  });

  it('lê o CSV de uma planilha em português: ponto e vírgula, vírgula decimal, aspas e célula vazia sem efeito', async () => {
    const { upload, linesOf, batches } = makeBatches();
    const batchId = await upload(
      csv(
        '\uFEFFop;barcode;origin;name;brand;state;kcal;proteinG;carbsG;fatG;nutrients.sodium;measures;allergens',
        'create;7890000000017;team;"Queijo; tipo ""minas""";;solid;264;17,4;3,2;20,2;31;"unit=30 | custom=170=Pote";milk',
        'create;7890000000024;team;Queijo ruim;;solid;muito;17,4;3,2;20,2;;;',
      ),
    );
    const [cheese, bad] = await linesOf(batchId);
    expect(batches.batches.get(batchId)?.fileName).toBe('nutrientes.csv');
    expect(cheese).toMatchObject({
      line: 2,
      result: 'valid',
      plan: { revision: { item: { name: 'Queijo; tipo "minas"', brand: null, per100: { proteinG: 17.4 }, nutrientsPer100: { sodium: 31 }, allergens: ['milk'], measures: [{ kind: 'unit', baseAmount: 30 }, { kind: 'custom', name: 'Pote', baseAmount: 170 }], verified: false } } },
    });
    expect(bad).toMatchObject({ line: 3, result: 'invalid', errors: [{ code: 'invalid', field: 'values.kcal' }] });
  });

  it('confere cada linha: valor negativo, operação, item repetido, código de outro item e nome igual (só aviso)', async () => {
    const { upload, submit, linesOf, catalog } = makeBatches();
    const lines = [
      { op: 'update', baseFoodId: YOGURT, fields: { values: { kcal: -5, proteinG: 1, carbsG: 1, fatG: 1 } } },
      { op: 'apagar', baseFoodId: JUICE },
      { op: 'verify', baseFoodId: JUICE },
      { op: 'verify', baseFoodId: JUICE },
      { op: 'deactivate' },
    ];
    const found = await linesOf(await upload(new TextEncoder().encode(lines.map((line) => JSON.stringify(line)).join('\n')), 'application/x-ndjson'));
    expect(found.map(({ errors }) => errors[0])).toEqual([
      { code: 'negative', field: 'values.kcal' },
      { code: 'operation', field: 'op' },
      { code: 'repeated-row', field: null },
      { code: 'repeated-row', field: null },
      { code: 'required', field: 'baseFoodId' },
    ]);
    const { item } = (await catalog.find(YOGURT))!;
    const [same, duplicate] = await linesOf(await submit([{ ...NEW_ITEM, fields: { ...NEW_ITEM.fields, name: item.name.toUpperCase(), brand: item.brand ?? undefined } }, { op: 'update', baseFoodId: JUICE, fields: { barcode: item.barcode } }]));
    expect(same).toMatchObject({ result: 'valid', errors: [{ code: 'same-name', field: 'name' }] });
    expect(duplicate).toMatchObject({ result: 'invalid', errors: [{ code: 'duplicate-barcode', field: 'barcode' }] });
  });

  it('numera as linhas como a planilha, também depois de uma linha em branco', async () => {
    const { upload, linesOf } = makeBatches();
    const lines = await linesOf(await upload(csv('op,baseFoodId', `verify,${YOGURT}`, '', ',', `verify,${JUICE}`, '')));
    expect(lines.map(({ line }) => line)).toEqual([2, 5]);
  });

  it('uma linha fora do contrato é relatada sem levar adiante o que ela trouxe de errado', async () => {
    const { upload, linesOf, batches } = makeBatches();
    const lines = [{ op: 'apagar', baseFoodId: { a: 1 }, barcode: 789, fields: { name: 12 } }, { op: 'update', baseFoodId: YOGURT, fields: null }, 'texto'];
    const batchId = await upload(new TextEncoder().encode(lines.map((line) => JSON.stringify(line)).join('\n')), 'application/x-ndjson');
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'preview-ready', operations: ['update'], counts: { invalid: 3 } });
    expect((await linesOf(batchId)).map(({ op, baseFoodId, barcode, name }) => [op, baseFoodId, barcode, name])).toEqual([[null, null, null, null], ['update', YOGURT, null, null], [null, null, null, null]]);
  });

  it('só curador e administrador enviam, com motivo e com uma origem das linhas; o envio precisa ter chegado', async () => {
    const { command, trail } = makeBatches();
    const lines = [{ op: 'verify', baseFoodId: YOGURT }];
    expect((await command('bia', 'AdminSubmitCatalogBatch', { lines, reason: REASON })).status).toBe(403);
    expect((await command('caio', 'AdminSubmitCatalogBatch', { lines })).body.code).toBe('reason_required');
    expect((await command('caio', 'AdminSubmitCatalogBatch', { reason: REASON })).status).toBe(400);
    expect((await command('caio', 'AdminSubmitCatalogBatch', { uploadId: 'nenhum', lines, reason: REASON })).status).toBe(400);
    expect((await command('caio', 'AdminSubmitCatalogBatch', { uploadId: 'nenhum', reason: REASON })).body.code).toBe('upload_not_found');
    const { body } = await command('caio', 'AdminCreateCatalogBatchUpload', { fileName: 'a.csv', contentType: 'text/csv', sizeBytes: 10 });
    expect((await command('caio', 'AdminSubmitCatalogBatch', { uploadId: body.result?.uploadId, reason: REASON })).body.code).toBe('upload_incomplete');
    await command('caio', 'AdminSubmitCatalogBatch', { lines, reason: REASON });
    expect(trail.at(-1)).toMatchObject({ result: 'done', target: { type: 'batch', id: 'L-0001' } });
  });
});

describe('RF-BKO-CATBASE-003: aplicar o lote e acompanhar', () => {
  it('C01 e C02: aplica só as válidas, com autor e motivo no histórico, e o relatório diz o resultado de cada linha', async () => {
    const { submit, apply, batches, catalog, files } = makeBatches();
    const batchId = await submit([NEW_ITEM, { op: 'update', baseFoodId: YOGURT, fields: protein(4.1) }, { op: 'verify', baseFoodId: 'ali_99999' }]);
    expect((await apply(batchId)).body.result).toEqual({ batchId, state: 'applying' });
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'applied', done: 3, total: 3, counts: { applied: 2, skipped: 0 } });
    expect((await catalog.find(YOGURT))?.item.per100.proteinG).toBe(4.1);
    expect(catalog.history.toSorted((a, b) => a.version - b.version)).toMatchObject([{ version: 1, change: 'created', previous: null }, { foodId: YOGURT, version: 2, batchId, reason: 'Atualização trimestral', operatorName: expect.stringMatching(/./) }]);
    expect(catalog.outbox.map(({ data }) => data)).toEqual(expect.arrayContaining([expect.objectContaining({ baseFoodId: YOGURT, batchId })]));
    expect(batches.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.CatalogBatchApplied.v1', data: { batchId, kind: 'change', applied: 2, skipped: 0 } });
    const report = files.reports.get(`${batchId}/result`)!.split('\r\n');
    expect(report[1]).toContain('Tofu firme,criada');
    expect(report[2]).toContain('atualizada');
    expect(report[3]).toContain('com erro,item não existe');
  });

  it('C03: a prévia vence em 24 horas', async () => {
    const { submit, apply, time, catalog } = makeBatches();
    const batchId = await submit([{ op: 'deactivate', baseFoodId: YOGURT }]);
    time.now = new Date(time.now.getTime() + 24 * 60 * 60_000);
    expect(await apply(batchId)).toMatchObject({ status: 409, body: { code: 'batch_preview_expired', detail: 'Prévia vencida. Gere uma nova.' } });
    expect(catalog.history).toEqual([]);
  });

  it('C04: rejeita o item alterado depois da prévia e aplica os outros', async () => {
    const { submit, apply, confirm, linesOf, batches } = makeBatches();
    const batchId = await submit([{ op: 'update', baseFoodId: YOGURT, fields: protein(4.1) }, { op: 'deactivate', baseFoodId: JUICE }]);
    expect((await confirm('rafa', 'AdminUpdateBaseFood', { baseFoodId: YOGURT, expectedVersion: 1, changes: { brand: 'Outra' }, reason: REASON })).status).toBe(200);
    await apply(batchId);
    expect((await linesOf(batchId)).map(({ result, errors }) => [result, errors[0]?.code])).toEqual([['rejected', 'changed-after-preview'], ['applied', undefined]]);
    expect(batches.batches.get(batchId)?.counts).toMatchObject({ applied: 1, skipped: 1 });
  });

  it('C05: aplicar de novo responde com o lote aplicado e não repete nada', async () => {
    const { submit, apply, catalog } = makeBatches();
    const batchId = await submit([{ op: 'deactivate', baseFoodId: YOGURT }]);
    await apply(batchId);
    expect(await apply(batchId)).toMatchObject({ status: 200, body: { result: { batchId, state: 'applied' } } });
    expect(catalog.history).toHaveLength(1);
  });

  it('segue de onde parou: uma fatia repetida não aplica nem conta duas vezes, e pedir de novo retoma o lote', async () => {
    const { submit, command, queue, worker, drain, batches, catalog } = makeBatches();
    const lines = Array.from({ length: SLICE + 5 }, (_, i) => ({ op: 'create', origin: 'team', fields: { ...NEW_ITEM.fields, name: `Item ${i}` } }));
    const batchId = await submit(lines);
    await command('caio', 'AdminApplyCatalogBatch', { batchId, reason: REASON });
    const first = queue.steps.shift()!;
    await worker.run(first);
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'applying', done: SLICE, counts: { applied: SLICE } });
    queue.steps.length = 0; // the message for the next slice is lost
    await command('caio', 'AdminApplyCatalogBatch', { batchId, reason: REASON });
    await worker.run(first);
    await drain();
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'applied', counts: { applied: SLICE + 5, skipped: 0 } });
    expect(catalog.history).toHaveLength(SLICE + 5);
  });

  it('um item que segue em disputa faz a fila tentar a fatia de novo, em vez de parar o lote', async () => {
    const { submit, command, queue, worker, drain, batches, catalog } = makeBatches();
    const batchId = await submit([{ op: 'deactivate', baseFoodId: YOGURT }]);
    await command('caio', 'AdminApplyCatalogBatch', { batchId, reason: REASON });
    const step = queue.steps.shift()!;
    const write = vi.spyOn(catalog, 'write').mockRejectedValue(new ConcurrentUpdateError());
    await expect(worker.run(step)).rejects.toThrow('in dispute');
    write.mockRestore();
    await worker.run(step);
    await drain();
    expect(batches.batches.get(batchId)).toMatchObject({ state: 'applied', counts: { applied: 1 } });
  });

  it('uma prévia que o serviço não consegue gerar aparece como recusada, não parada', async () => {
    const { command, queue, worker, batches } = makeBatches();
    await command('caio', 'AdminSubmitCatalogBatch', { lines: [NEW_ITEM], reason: REASON });
    await worker.giveUp(queue.steps[0]!);
    expect(batches.batches.get('L-0001')).toMatchObject({ state: 'failed', failure: { code: 'internal', field: null } });
  });
});

describe('RF-BKO-CATBASE-004: desativar, reativar e verificar em lote', () => {
  it('C01, C02 e C03: muda o estado e o selo, e nada é apagado', async () => {
    const { submit, apply, catalog, linesOf } = makeBatches();
    const size = catalog.items.size;
    await apply(await submit([{ op: 'deactivate', baseFoodId: YOGURT }, { op: 'verify', baseFoodId: JUICE, fields: { values: { kcal: 50, proteinG: 1, carbsG: 10, fatG: 0.1 } } }]));
    expect((await catalog.find(YOGURT))?.item.active).toBe(false);
    expect((await catalog.find(JUICE))?.item).toMatchObject({ verified: true, per100: { kcal: 50 } });
    expect(catalog.items.size).toBe(size);
    const again = await submit([{ op: 'deactivate', baseFoodId: YOGURT }]);
    expect((await linesOf(again))[0]).toMatchObject({ result: 'invalid', errors: [{ code: 'state', field: null }] });
    expect((await apply(again)).body.code).toBe('batch_without_changes');
    await apply(await submit([{ op: 'reactivate', baseFoodId: YOGURT }]));
    expect((await catalog.find(YOGURT))?.item.active).toBe(true);
  });
});

describe('RF-BKO-CATBASE-007: desfazer um lote', () => {
  it('C01 e C02: volta cada item ao que era, desativa os criados e pula o que mudou depois', async () => {
    const { submit, apply, undo, confirm, catalog, batches, linesOf } = makeBatches();
    const before = (await catalog.find(YOGURT))!.item;
    const batchId = await submit([{ op: 'update', baseFoodId: YOGURT, fields: protein(4.1) }, NEW_ITEM, { op: 'deactivate', baseFoodId: JUICE }]);
    await apply(batchId);
    await confirm('rafa', 'AdminUpdateBaseFood', { baseFoodId: JUICE, expectedVersion: 2, changes: { brand: 'Outra' }, reason: REASON });
    const { body } = await undo(batchId);
    expect(body.result).toEqual({ undoBatchId: 'L-0002', state: 'validating' });
    expect(batches.batches.get('L-0002')).toMatchObject({ kind: 'undo', undoOf: batchId, state: 'preview-ready', counts: { valid: 2, skipped: 1 } });
    expect((await linesOf('L-0002')).map(({ result, errors }) => [result, errors[0]?.code])).toEqual([['valid', undefined], ['valid', undefined], ['skipped', 'changed-after-batch']]);
    expect((await catalog.find(YOGURT))?.item.per100.proteinG).toBe(4.1);

    await apply('L-0002');
    expect((await catalog.find(YOGURT))?.item).toEqual(before);
    expect([...catalog.items.values()].find(({ item }) => item.name === 'Tofu firme')?.item.active).toBe(false);
    expect((await catalog.find(JUICE))?.item.brand).toBe('Outra');
    expect(batches.batches.get(batchId)?.undoneBy).toBe('L-0002');
    expect((await undo(batchId)).body.code).toBe('batch_already_undone');
  });

  it('C03: o prazo é de 30 dias, e só um lote aplicado é desfeito', async () => {
    const { submit, apply, undo, time } = makeBatches();
    const batchId = await submit([{ op: 'deactivate', baseFoodId: YOGURT }]);
    expect((await undo(batchId)).body.code).toBe('batch_not_undoable');
    await apply(batchId);
    time.now = new Date(time.now.getTime() + UNDO_TTL_MS + 1);
    expect((await undo(batchId)).body.code).toBe('batch_undo_expired');
  });
});
