// RF-BKO-CATBASE-001 C03: o resultado da busca sai no arquivo dos lotes. As buscas estão no lado das consultas.
import { describe, expect, it } from 'vitest';
import type { BaseItem } from '../src/domain/base-catalog.ts';
import { readBatchFile } from '../src/domain/batch-file.ts';
import { originOf } from '../src/domain/catalog-export.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { DynamoBaseCatalogStore } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { S3BatchFiles } from '../src/adapters/outbound/s3/s3-batch-files.ts';
import { REASON, YOGURT, makeManagement } from './management-helpers.ts';

const EXPORT = 'AdminExportBaseFoods';
const seed = seedBaseFoods()[0]!;
const item = (over: Partial<BaseItem>): BaseItem => ({ ...seed, ...over });
const MILK = item({ foodId: 'yogurt', name: 'Yogurt, plain, whole milk', names: { 'pt-BR': 'Iogurte natural integral' }, brand: 'Fazenda', barcode: '012345678905', source: 'usda-foundation', category: 'dairy', verified: true });
const OATS = item({ foodId: 'oats', name: 'Açaí com aveia', brand: null, barcode: null, source: 'open-food-facts', verified: false, category: 'grains-and-cereals' });
const OLD = item({ foodId: 'old', name: 'Zero cola', brand: null, barcode: null, source: 'open-food-facts', verified: false, active: false, category: null });
type Exported = { items: number; download: { url: string; fileName: string; sizeBytes: number; expiresAt: string } };

const csvOf = (api: ReturnType<typeof makeManagement>) => [...api.files.reports].filter(([key]) => key.startsWith('exports/')).at(-1)?.[1] ?? '';
const idsIn = (csv: string) => {
  const file = readBatchFile(new TextEncoder().encode(csv), 'csv');
  return 'lines' in file ? file.lines.map(({ content }) => (content as { baseFoodId: string }).baseFoodId) : file.failure;
};

describe('RF-BKO-CATBASE-001: exportar o resultado da busca', () => {
  it('C03: qualquer papel exporta o que a lista mostra, com os mesmos filtros e na mesma ordem', async () => {
    const api = makeManagement([OLD, MILK, OATS]);
    const cases: [object, string[]][] = [
      [{}, ['oats', 'yogurt', 'old']],
      [{ term: '0012345678905' }, ['yogurt']],
      [{ term: 'fazenda milk yogurt' }, ['yogurt']],
      [{ term: 'acai' }, ['oats']],
      [{ term: 'iogurte integral' }, ['yogurt']],
      [{ term: 'old' }, ['old']],
      [{ origin: 'open-food-facts', status: 'active', verified: false }, ['oats']],
      [{ status: 'inactive', category: 'other' }, ['old']],
    ];
    for (const [filter, ids] of cases) {
      const { status, body } = await api.command('bia', EXPORT, filter);
      expect([status, (body.result as unknown as Exported).items, idsIn(csvOf(api))]).toEqual([200, ids.length, ids]);
    }
    const { body } = await api.command('bia', EXPORT, { term: 'fazenda' });
    expect((body.result as unknown as Exported).download).toMatchObject({ fileName: 'catalogo-base-2026-12-08.csv', sizeBytes: Buffer.byteLength(csvOf(api)) });
    expect(api.trail.at(-1)).toMatchObject({ operation: EXPORT, term: 'fazenda', result: 'done' });
    expect(api.logs.join('')).not.toContain('"fazenda"');
  });

  it('nada encontrado: só o cabeçalho', async () => {
    const api = makeManagement([MILK]);
    expect((await api.command('bia', EXPORT, { term: 'nenhum' })).body.result).toMatchObject({ items: 0 });
    expect(csvOf(api).trim().split('\r\n')).toHaveLength(1);
  });

  it('C03: o arquivo é o dos lotes: de volta como saiu não muda nada, e uma célula editada muda só o campo dela', async () => {
    const precise = item({ foodId: 'precise', barcode: null, name: '=SOMA(1;2), "integral"', verified: true, source: 'usda-foundation', per100: { kcal: 61.347, proteinG: 3.4712, carbsG: 4.66, fatG: 3.25 }, nutrientsPer100: { fiber: 1.23456 }, measures: [{ measureId: 'm1', kind: 'custom', name: 'cracker 1 cracker = 6.5g', baseAmount: 6.5 }], defaultMeasureId: 'm1' });
    const api = makeManagement([...seedBaseFoods(), precise, OLD]);
    const send = async (csv: string) => {
      const upload = (await api.command('caio', 'AdminCreateCatalogBatchUpload', { fileName: 'c.csv', contentType: 'text/csv', sizeBytes: 10 })).body.result as { uploadId: string };
      api.files.uploads.set(upload.uploadId, new TextEncoder().encode(csv));
      const { batchId } = (await api.command('caio', 'AdminSubmitCatalogBatch', { uploadId: upload.uploadId, reason: REASON })).body.result as { batchId: string };
      await api.drain();
      return (await api.batches.lines(batchId, 0, 1000)).map(({ line }) => line);
    };
    await api.command('caio', EXPORT, {});
    const csv = csvOf(api);
    expect((await send(csv)).filter(({ result }) => result !== 'unchanged')).toEqual([]);
    const name = seedBaseFoods().find(({ foodId }) => foodId === YOGURT)!.name;
    expect((await send(csv.replace(name, 'Outro nome'))).filter(({ result }) => result !== 'unchanged')).toMatchObject([{ baseFoodId: YOGURT, result: 'valid', changes: [{ field: 'name', before: name, after: 'Outro nome' }] }]);
  });

  it('C03: um nome da carga com mais de 80 caracteres volta como saiu; só o nome novo segue o limite', async () => {
    const long = `Snack, ${'oat bran, '.repeat(12)}plain`;
    const api = makeManagement([item({ foodId: 'long', name: long, barcode: null })]);
    const send = async (op: 'create' | 'update', fields: object) => {
      const line = { op, ...(op === 'create' ? { origin: 'team' } : { baseFoodId: 'long' }), fields };
      const { status, body } = await api.command('caio', 'AdminSubmitCatalogBatch', { lines: [line], reason: REASON });
      expect(status).toBe(200);
      await api.drain();
      return (await api.batches.lines((body.result as { batchId: string }).batchId, 0, 10)).map(({ line }) => line)[0];
    };
    const values = { kcal: 77, proteinG: 1, carbsG: 2, fatG: 1 };
    expect(await send('update', { name: long })).toMatchObject({ result: 'unchanged' });
    const edited = await send('update', { name: long, values });
    expect(edited).toMatchObject({ result: 'valid', name: long });
    expect(edited!.changes.map(({ field }) => field)).not.toContain('name');
    const refused = { result: 'invalid', errors: [{ code: 'invalid', field: 'name' }] };
    expect(await send('update', { name: `${long}, new` })).toMatchObject(refused);
    expect(await send('create', { name: long, state: 'solid', values })).toMatchObject(refused);
  });

  it('diz a origem como a busca diz', () => {
    expect(['usda-foundation', 'usda-sr-legacy', 'open-food-facts', 'reviewed-suggestion', 'team', undefined].map(originOf)).toEqual(['usda', 'usda', 'open-food-facts', 'reviewed-suggestion', 'team', 'team']);
  });

  it('lê todas as páginas do catálogo, e o endereço baixa só aquele arquivo, por 5 minutos', async () => {
    const pages = [{ Items: [{ data: MILK }], LastEvaluatedKey: { PK: 'x' } }, { Items: [{ data: OATS }] }];
    expect(await new DynamoBaseCatalogStore({ send: async () => pages.shift() }, 't').all()).toEqual([MILK, OATS]);
    process.env.AWS_ACCESS_KEY_ID ??= 'test';
    process.env.AWS_SECRET_ACCESS_KEY ??= 'test';
    process.env.AWS_REGION ??= 'us-east-1';
    const { S3Client } = await import('@aws-sdk/client-s3');
    const client = new S3Client({});
    const sent: unknown[] = [];
    client.send = (async (command: { input: unknown }) => void sent.push(command.input)) as never;
    const { url } = await new S3BatchFiles('lotes', client).putExport('e1', 'a', 'catalogo.csv');
    expect(sent).toMatchObject([{ Bucket: 'lotes', Key: 'exports/e1.csv', Body: 'a' }]);
    expect([new URL(url).pathname, new URL(url).searchParams.get('X-Amz-Expires')]).toEqual(['/exports/e1.csv', '300']);
  });
});
