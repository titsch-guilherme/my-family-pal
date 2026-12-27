import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { publishedOpenCopy } from '../src/adapters/outbound/search/open-copy.ts';
import { buildApp } from '../src/main/app.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { testConfig } from './helpers.ts';

const PATH = '/api/nutrition/v1/open-data/open-food-facts';
const KEY = 'alimentos-de-marca/2027-01-02.1/produtos-de-marca.jsonl.gz';
const manifest = (over: object = {}) => {
  const path = join(mkdtempSync(join(tmpdir(), 'mfp-')), 'manifesto.json');
  writeFileSync(path, JSON.stringify({ versao: '2027-01-02.1', arquivos: [], ...over }));
  return path;
};
const sign = vi.fn(async (key: string, fileName: string) => `https://bucket.example/${key}?file=${fileName}`);
const get = async (path: string) => buildApp(await createLocalContainer(testConfig, { openCopy: publishedOpenCopy(sign, path) })).inject({ method: 'GET', url: PATH });

describe('RF-IDF-SOBRE-005 Atribuições de dados e conteúdo', () => {
  it('[RF-IDF-SOBRE-005] C07 A cópia aberta acompanha o catálogo: without login, the address gives the file of the version in the catalog', async () => {
    const res = await get(manifest({ copiaAberta: { chave: KEY } }));
    expect(res.statusCode).toBe(302);
    expect(res.headers).toMatchObject({ location: `https://bucket.example/${KEY}?file=open-food-facts-2027-01-02.1.jsonl.gz`, 'cache-control': 'no-store' });
  });

  it('[RF-IDF-SOBRE-005] C07 without a published copy the address does not exist', async () => {
    sign.mockClear();
    for (const path of [manifest(), '/nowhere']) expect((await get(path)).statusCode).toBe(404);
    expect(sign).not.toHaveBeenCalled();
  });
});
