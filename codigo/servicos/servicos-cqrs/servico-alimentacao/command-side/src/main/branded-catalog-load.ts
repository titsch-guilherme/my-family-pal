// Finds the branded product artifact (ADR-0074 item 2): the manifest travels with the bundle and the file is in the load
// bucket. A file whose SHA-256 is not the one of the manifest is refused and nothing is applied.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import type { BrandedItem } from '../ports/branded-catalog-load.ts';

export const BRANDED_MANIFEST = 'produtos-de-marca.manifesto.json';
const ITEMS_FILE = 'produtos-de-marca.jsonl.gz';

export interface BrandedArtifact { readonly version: string; readonly key: string; readonly sha256: string; /** The file is offered to anyone, with its license inside (RN-IDF-SOBRE-009). */ readonly openCopy: boolean }

/** Undefined while no load was published: the manifest only enters the repository with one. */
export function brandedArtifact(path: string): BrandedArtifact | undefined {
  if (!existsSync(path)) return undefined;
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as { versao: string; arquivos: { nome: string; chave: string; sha256: string }[]; copiaAberta?: { chave: string } };
  const file = manifest.arquivos.find((a) => a.nome === ITEMS_FILE);
  if (!file) throw new Error(`${BRANDED_MANIFEST} does not list ${ITEMS_FILE}`);
  return { version: manifest.versao, key: file.chave, sha256: file.sha256, openCopy: manifest.copiaAberta?.chave === file.chave };
}

export async function* brandedItems(gz: Buffer, artifact: BrandedArtifact): AsyncGenerator<BrandedItem> {
  const hash = createHash('sha256').update(gz).digest('hex');
  if (hash !== artifact.sha256) throw new Error(`${artifact.key}: SHA-256 ${hash} does not match the manifest (${artifact.sha256})`);
  for await (const line of createInterface({ input: Readable.from([gz]).pipe(createGunzip()), crlfDelay: Number.POSITIVE_INFINITY })) {
    if (line === '') continue;
    const item = JSON.parse(line) as Partial<BrandedItem>;
    // The first line is the source and the license of the file.
    if (item.foodId !== undefined) yield item as BrandedItem;
  }
}
