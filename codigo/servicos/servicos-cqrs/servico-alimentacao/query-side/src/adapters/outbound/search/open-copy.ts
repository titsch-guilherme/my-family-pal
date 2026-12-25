// The open copy of the Open Food Facts products (RN-IDF-SOBRE-009): the very file the deploy applied to the catalog, which
// carries its source and license inside. The manifest packaged with the Lambda names it, so the copy and the products
// change in the same deploy.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BRANDED_MANIFEST } from './published-index.ts';
import type { SignDownload } from '../s3/load-bucket.ts';

/** Gives the address of the copy, or undefined when the published load has none. */
export type OpenCopy = () => Promise<string | undefined>;

export function publishedOpenCopy(sign: SignDownload, manifest = fileURLToPath(new URL(BRANDED_MANIFEST, import.meta.url))): OpenCopy {
  if (!existsSync(manifest)) return async () => undefined;
  const { versao, copiaAberta } = JSON.parse(readFileSync(manifest, 'utf8')) as { versao: string; copiaAberta?: { chave: string } };
  return async () => (copiaAberta ? sign(copiaAberta.chave, `open-food-facts-${versao}.jsonl.gz`) : undefined);
}
