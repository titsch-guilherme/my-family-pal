// Reads the base food catalog artifact (alimentos-base.jsonl.gz + manifesto.json, ADR-0074 item 1) from a folder and
// checks it against the manifest: a file whose SHA-256 does not match is refused, nothing is applied.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import type { ArtifactItem } from '../application/apply-base-catalog.ts';

export const ARTIFACT_FILE = 'alimentos-base.jsonl.gz';
export const MANIFEST_FILE = 'manifesto.json';

interface Manifest {
  readonly versao: string;
  readonly arquivos: ReadonlyArray<{ readonly nome: string; readonly sha256: string; readonly itens: number }>;
}

export function readBaseCatalogArtifact(dir: string): { version: string; items: ArtifactItem[] } {
  const manifest = JSON.parse(readFileSync(join(dir, MANIFEST_FILE), 'utf8')) as Manifest;
  const entry = manifest.arquivos.find((a) => a.nome === ARTIFACT_FILE);
  if (!entry) throw new Error(`${MANIFEST_FILE} does not list ${ARTIFACT_FILE}`);
  const gz = readFileSync(join(dir, ARTIFACT_FILE));
  const hash = createHash('sha256').update(gz).digest('hex');
  if (hash !== entry.sha256) throw new Error(`${ARTIFACT_FILE}: SHA-256 ${hash} does not match the manifest (${entry.sha256})`);
  const items = gunzipSync(gz).toString('utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l) as ArtifactItem);
  if (items.length !== entry.itens) throw new Error(`${ARTIFACT_FILE}: ${items.length} items, the manifest says ${entry.itens}`);
  return { version: manifest.versao, items };
}
