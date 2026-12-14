// Opens the name index of the base catalog packaged next to the query Lambda bundle (`catalogo-base.sqlite`, built by
// `scripts/build.ts` from the load artifact, ADR-0074 item 5). The file is copied to /tmp once per Lambda instance:
// SQLite opens it there without touching the read-only code folder.
import { copyFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SqliteBaseIndex } from './base-index.ts';

export const INDEX_FILE = 'catalogo-base.sqlite';

export function openPackagedIndex(dir = fileURLToPath(new URL('.', import.meta.url))): SqliteBaseIndex {
  const packaged = join(dir, INDEX_FILE);
  if (!existsSync(packaged)) throw new Error(`base catalog index not found at ${packaged}: build the query Lambda with scripts/build.ts`);
  const local = join(tmpdir(), INDEX_FILE);
  if (!existsSync(local)) copyFileSync(packaged, local);
  return new SqliteBaseIndex(local);
}
