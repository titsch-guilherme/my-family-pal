// Opens the name index of the branded products (ADR-0074 item 5): the manifest packaged with the Lambda says which file of
// the load bucket to read and its SHA-256. It is read on the first search and kept while the instance lives.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import type { ReadObject } from '../s3/load-bucket.ts';
import { BrandedIndex } from './branded-index.ts';
import { logStage, msSince } from './stage-log.ts';

export const BRANDED_MANIFEST = 'produtos-de-marca.manifesto.json';
const INDEX_FILE = 'produtos-de-marca.index.bin.gz';
/** After a failure the search goes on without the products and tries again a little later. */
const RETRY_MS = 60_000;

/** A function that gives the index, or undefined when no load was published or the file cannot be read now. */
export function publishedBrandedIndex(
  read: ReadObject,
  { manifest = fileURLToPath(new URL(BRANDED_MANIFEST, import.meta.url)), now = Date.now }: { readonly manifest?: string; readonly now?: () => number } = {},
): () => Promise<BrandedIndex | undefined> {
  if (!existsSync(manifest)) return async () => undefined;
  const file = (JSON.parse(readFileSync(manifest, 'utf8')) as { arquivos: { nome: string; chave: string; sha256: string }[] }).arquivos.find((a) => a.nome === INDEX_FILE);
  if (!file) throw new Error(`${BRANDED_MANIFEST} does not list ${INDEX_FILE}`);
  let opening: Promise<BrandedIndex | undefined> | undefined;
  let retryAt = 0;
  const open = async () => {
    const start = performance.now();
    const gz = await read(file.chave);
    const downloadMs = msSince(start);
    const downloaded = performance.now();
    const hash = createHash('sha256').update(gz).digest('hex');
    if (hash !== file.sha256) throw new Error(`${file.chave}: SHA-256 ${hash} does not match the manifest (${file.sha256})`);
    const index = new BrandedIndex(gunzipSync(gz));
    logStage({ stage: 'branded index', bytes: gz.length, downloadMs, openMs: msSince(downloaded) });
    return index;
  };
  return () => {
    if (opening) return opening;
    if (now() < retryAt) return Promise.resolve(undefined);
    opening = open().catch((error: unknown) => {
      console.error(JSON.stringify({ level: 'error', msg: 'branded index not opened, searching the generic foods only', error: String(error) }));
      opening = undefined;
      retryAt = now() + RETRY_MS;
      return undefined;
    });
    return opening;
  };
}
