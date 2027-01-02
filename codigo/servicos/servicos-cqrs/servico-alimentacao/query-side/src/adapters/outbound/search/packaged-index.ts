// Opens the name index of the base catalog packaged next to the query Lambda bundle (`catalogo-base.index.json`, built
// by `scripts/build.ts` from the load artifact, ADR-0074 item 5 and ADR-0075). It is read into memory once per Lambda
// instance.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BaseSearchIndex, buildIndex, readArtifact } from './base-index.ts';
import { logStage, msSince } from './stage-log.ts';

export const INDEX_FILE = 'catalogo-base.index.json';

/** The load artifact in the repository, used when the service runs from its source instead of the bundle. */
const SOURCE_ARTIFACT = fileURLToPath(new URL('../../../../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url));

export function openPackagedIndex(dir = fileURLToPath(new URL('.', import.meta.url))): BaseSearchIndex {
  const packaged = join(dir, INDEX_FILE);
  if (existsSync(packaged)) return new BaseSearchIndex(readFileSync(packaged, 'utf8'));
  if (existsSync(SOURCE_ARTIFACT)) return new BaseSearchIndex(buildIndex(readArtifact(readFileSync(SOURCE_ARTIFACT))).json); // run from the source (local profile)
  throw new Error(`base catalog index not found at ${packaged}: build the query Lambda with scripts/build.ts`);
}

/**
 * The packaged index opened on the first search, not when the container is built: the projector Lambda shares the
 * composition root but never searches, and its bundle has no index (it failed at init without this).
 */
export function lazyIndex(open: () => BaseSearchIndex = openPackagedIndex): Pick<BaseSearchIndex, 'search' | 'update'> {
  let index: BaseSearchIndex | undefined;
  const opened = () => {
    if (index) return index;
    const start = performance.now();
    index = open();
    logStage({ stage: 'base index', openMs: msSince(start) });
    return index;
  };
  return { search: (q) => opened().search(q), update: (items) => opened().update(items) };
}
