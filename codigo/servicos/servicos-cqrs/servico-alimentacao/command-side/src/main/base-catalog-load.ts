// Reads the base food catalog artifact (alimentos-base.jsonl.gz + manifesto.json, ADR-0074 item 1) from a folder and
// checks it against the manifest: a file whose SHA-256 does not match is refused, nothing is applied.
// The base recipe catalog (catalogo-base-de-receitas.jsonl) is read the same way (RF-ALI-RECEITA-011).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import type { ArtifactItem, RecipeArtifactItem } from '../application/apply-base-catalog.ts';

export const ARTIFACT_FILE = 'alimentos-base.jsonl.gz';
export const RECIPES_FILE = 'catalogo-base-de-receitas.jsonl';
export const MANIFEST_FILE = 'manifesto.json';

interface Manifest {
  readonly versao: string;
  readonly arquivos: ReadonlyArray<{ readonly nome: string; readonly sha256: string; readonly itens: number }>;
}

function readArtifact<T>(dir: string, file: string): { version: string; items: T[] } {
  const manifest = JSON.parse(readFileSync(join(dir, MANIFEST_FILE), 'utf8')) as Manifest;
  const entry = manifest.arquivos.find((a) => a.nome === file);
  if (!entry) throw new Error(`${MANIFEST_FILE} does not list ${file}`);
  const bytes = readFileSync(join(dir, file));
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== entry.sha256) throw new Error(`${file}: SHA-256 ${hash} does not match the manifest (${entry.sha256})`);
  const items = (file.endsWith('.gz') ? gunzipSync(bytes) : bytes).toString('utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l) as T);
  if (items.length !== entry.itens) throw new Error(`${file}: ${items.length} items, the manifest says ${entry.itens}`);
  return { version: manifest.versao, items };
}

export const readBaseCatalogArtifact = (dir: string) => readArtifact<ArtifactItem>(dir, ARTIFACT_FILE);

export const readBaseRecipesArtifact = (dir: string) => readArtifact<RecipeArtifactItem>(dir, RECIPES_FILE);
