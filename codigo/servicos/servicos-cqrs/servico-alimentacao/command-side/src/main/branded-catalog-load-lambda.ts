// Lambda that applies the branded product load after the deploy (ADR-0074 item 3). It is called asynchronously, so the
// deploy does not wait for it. When the 15 minutes are not enough it fails on purpose: Lambda calls it again, and it goes
// on from the shards that are left.
import { fileURLToPath } from 'node:url';
import { DynamoBrandedCatalogLoadStore } from '../adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { loadBucket } from '../adapters/outbound/s3/load-bucket.ts';
import { applyBrandedCatalog } from '../application/apply-branded-catalog.ts';
import { BRANDED_MANIFEST, brandedArtifact, brandedItems } from './branded-catalog-load.ts';

/** A shard takes seconds; no new one starts in the last minute. */
const LAST_START_MS = 60_000;

export const handler = async (_event: unknown, context: { getRemainingTimeInMillis(): number }) => {
  const table = process.env['BRANDED_TABLE_NAME'];
  const bucket = process.env['LOAD_BUCKET'];
  if (!table || !bucket) throw new Error('BRANDED_TABLE_NAME and LOAD_BUCKET are required');
  const artifact = brandedArtifact(fileURLToPath(new URL(BRANDED_MANIFEST, import.meta.url)));
  if (!artifact) {
    console.log(JSON.stringify({ msg: 'branded catalog load', status: 'no-artifact' }));
    return;
  }
  // The adapted data is only used where it is offered back under the ODbL (RN-IDF-SOBRE-009 d).
  if (!artifact.openCopy) {
    console.log(JSON.stringify({ msg: 'branded catalog load', status: 'no-open-copy', version: artifact.version }));
    return;
  }
  const gz = await loadBucket(bucket)(artifact.key);
  const report = await applyBrandedCatalog(new DynamoBrandedCatalogLoadStore(createDocumentClient(), table), artifact.version, brandedItems(gz, artifact), () => context.getRemainingTimeInMillis() > LAST_START_MS);
  console.log(JSON.stringify({ msg: 'branded catalog load', ...report }));
  if (!report.finished) throw new Error(`branded catalog ${report.version}: time ran out after ${report.shards} shards; the retry goes on`);
};
