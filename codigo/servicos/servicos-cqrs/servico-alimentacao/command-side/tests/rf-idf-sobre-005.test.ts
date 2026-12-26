import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { licenseLine } from '../../../../../ferramentas-de-carga/alimentos-de-marca/gerar.ts';
import { brandedArtifact, brandedItems } from '../src/main/branded-catalog-load.ts';

const read = vi.hoisted(() => vi.fn());
vi.mock('../src/adapters/outbound/s3/load-bucket.ts', () => ({ loadBucket: () => read }));
vi.mock('../src/main/branded-catalog-load.ts', async (original) => {
  const real = await original<typeof import('../src/main/branded-catalog-load.ts')>();
  return { ...real, brandedArtifact: vi.fn(real.brandedArtifact) };
});

const KEY = 'alimentos-de-marca/2027-01-02.1/produtos-de-marca.jsonl.gz';
const manifest = (over: object = {}) => {
  const path = join(mkdtempSync(join(tmpdir(), 'mfp-')), 'manifesto.json');
  writeFileSync(path, JSON.stringify({ versao: '2027-01-02.1', arquivos: [{ nome: 'produtos-de-marca.jsonl.gz', chave: KEY, sha256: 'x' }], ...over }));
  return path;
};

describe('RF-IDF-SOBRE-005 Atribuições de dados e conteúdo', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('[RF-IDF-SOBRE-005] C07 A cópia aberta acompanha o catálogo: a load without the open copy of its version is not applied', async () => {
    expect(brandedArtifact(manifest({ copiaAberta: { chave: KEY } }))).toMatchObject({ version: '2027-01-02.1', openCopy: true });
    expect(brandedArtifact(manifest())).toMatchObject({ openCopy: false });
    // The copy of another version does not count.
    const old = brandedArtifact(manifest({ copiaAberta: { chave: KEY.replace('2027-01-02.1', '2026-12-25.1') } }))!;
    expect(old.openCopy).toBe(false);

    vi.stubEnv('BRANDED_TABLE_NAME', 'branded');
    vi.stubEnv('LOAD_BUCKET', 'loads');
    vi.mocked(brandedArtifact).mockReturnValueOnce(old);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { handler } = await import('../src/main/branded-catalog-load-lambda.ts');
    await handler({}, { getRemainingTimeInMillis: () => 900_000 });
    expect(read).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('no-open-copy'));
    log.mockRestore();
  });

  it('[RF-IDF-SOBRE-005] C07 the file applied is the one offered: the source and the license open it, and the load skips them', async () => {
    const first = licenseLine('2027-01-02.1');
    expect(first).toMatchObject({ database: 'Open Food Facts', license: expect.stringContaining('ODbL'), licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/', version: '2027-01-02.1' });
    const gz = gzipSync(`${JSON.stringify(first)}\n${JSON.stringify({ foodId: 'off-00000000000101', name: 'x', active: true })}\n`);
    const items = [];
    for await (const item of brandedItems(gz, { version: 'v', key: KEY, sha256: createHash('sha256').update(gz).digest('hex'), openCopy: true })) items.push(item.foodId);
    expect(items).toEqual(['off-00000000000101']);
  });
});
