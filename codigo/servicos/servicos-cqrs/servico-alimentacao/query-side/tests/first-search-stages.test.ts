import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DynamoBaseCatalog } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { BaseSearchIndex, buildIndex } from '../src/adapters/outbound/search/base-index.ts';
import { buildBrandedIndex } from '../src/adapters/outbound/search/branded-index.ts';
import { searchCatalog } from '../src/adapters/outbound/search/catalog-search.ts';
import { lazyIndex } from '../src/adapters/outbound/search/packaged-index.ts';
import { publishedBrandedIndex } from '../src/adapters/outbound/search/published-index.ts';

afterEach(() => vi.restoreAllMocks());

describe('stages of the first food search (DIV-2935)', () => {
  it('go to the log once for each instance, with durations and nothing of the search', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const gz = gzipSync(buildBrandedIndex([{ foodId: 'off-1', name: 'Granola bar', brand: 'Green Field', category: 'snacks' }], new Set()));
    const manifest = join(mkdtempSync(join(tmpdir(), 'mfp-stages-')), 'manifest.json');
    writeFileSync(manifest, JSON.stringify({ arquivos: [{ nome: 'produtos-de-marca.index.bin.gz', chave: 'a/b', sha256: createHash('sha256').update(gz).digest('hex') }] }));
    const generic = lazyIndex(() => new BaseSearchIndex(buildIndex([{ foodId: 'usda-1', name: 'Rice, white', category: null, active: true }]).json));
    const branded = publishedBrandedIndex(async () => gz, { manifest });
    const client = { send: async () => ({ Items: [], Responses: {} }) };
    // No item comes back: BatchGet of an unknown id answers without it.
    const catalog = new DynamoBaseCatalog(client as never, 'write', { search: async (q) => searchCatalog(generic, await branded(), q), update: generic.update });

    const q = { needle: 'zucchini rice', exclude: new Set<string>(), offset: 0, limit: 5 };
    await catalog.search(q);
    await catalog.search(q);

    const lines = info.mock.calls.map(([line]) => JSON.parse(line as string) as Record<string, unknown>);
    const ms = expect.any(Number);
    const common = { level: 'info', msg: 'catalog search stage' };
    expect(lines).toEqual([
      { ...common, stage: 'branded index', bytes: gz.length, downloadMs: ms, openMs: ms },
      { ...common, stage: 'base index', openMs: ms },
      { ...common, stage: 'first search', changesMs: ms, indexMs: ms, itemsMs: ms },
    ]);
    expect(JSON.stringify(lines)).not.toMatch(/zucchini|usda|off-/);
  });

  it('read the changes of the catalog while the index of the products is downloaded (DIV-2936)', async () => {
    const order: string[] = [];
    let changesRead = () => {};
    const waiting = new Promise<void>((resolve) => { changesRead = resolve; });
    const client = { send: async () => { order.push('changes asked'); await waiting; order.push('changes read'); return { Items: [], Responses: {} }; } };
    const index = { prepare: async () => { order.push('index asked'); changesRead(); }, search: async () => { order.push('searched'); return { ids: [], total: 0 }; }, update: () => {} };
    vi.spyOn(console, 'info').mockImplementation(() => {});
    await new DynamoBaseCatalog(client as never, 'write', index).search({ needle: 'rice', exclude: new Set<string>(), offset: 0, limit: 5 });
    expect(order).toEqual(['index asked', 'changes asked', 'changes read', 'searched']);
  });

  it('do not answer with the download halfway when the changes fail: the instance would freeze with it (DIV-2936)', async () => {
    const order: string[] = [];
    let downloaded = () => {};
    const download = new Promise<void>((resolve) => { downloaded = resolve; }).then(() => { order.push('index downloaded'); });
    const client = { send: async () => { setTimeout(downloaded, 5); throw new Error('DynamoDB is out'); } };
    const index = { prepare: () => download, search: async () => ({ ids: [], total: 0 }), update: () => {} };
    const search = new DynamoBaseCatalog(client as never, 'write', index).search({ needle: 'rice', exclude: new Set<string>(), offset: 0, limit: 5 });
    await expect(search.finally(() => order.push('answered'))).rejects.toThrow('DynamoDB is out');
    expect(order).toEqual(['index downloaded', 'answered']);
  });
});
