// Opens the name index of the base catalog packaged next to the query Lambda bundle (`catalogo-base.sqlite`, built by
// `scripts/build.ts` from the load artifact, ADR-0074 item 5). The file is copied to /tmp once per Lambda instance:
// SQLite opens it there without touching the read-only code folder.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIndex, readArtifact, SqliteBaseIndex } from './base-index.ts';

export const INDEX_FILE = 'catalogo-base.sqlite';

/** The load artifact in the repository, used when the service runs from its source instead of the bundle. */
const SOURCE_ARTIFACT = fileURLToPath(new URL('../../../../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url));

export function openPackagedIndex(dir = fileURLToPath(new URL('.', import.meta.url))): SqliteBaseIndex {
  const packaged = join(dir, INDEX_FILE);
  const local = join(tmpdir(), INDEX_FILE);
  if (!existsSync(local)) {
    if (existsSync(packaged)) copyFileSync(packaged, local);
    else if (existsSync(SOURCE_ARTIFACT)) buildIndex(local, readArtifact(readFileSync(SOURCE_ARTIFACT))); // run from the source (local profile)
    else throw new Error(`base catalog index not found at ${packaged}: build the query Lambda with scripts/build.ts`);
  }
  return new SqliteBaseIndex(local);
}

/**
 * The packaged index opened on the first search, not when the container is built: the projector Lambda shares the
 * composition root but never searches, and its bundle has no `catalogo-base.sqlite` (it failed at init without this).
 */
export function lazyIndex(open: () => SqliteBaseIndex = openPackagedIndex): { search: SqliteBaseIndex['search'] } {
  let index: SqliteBaseIndex | undefined;
  return { search: (q) => (index ??= open()).search(q) };
}
