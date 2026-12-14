// Lambda that applies the base food catalog load at deploy (ADR-0074 item 3): a CDK Trigger runs it after the
// service is deployed, whenever the packaged artifact changes. The artifact travels next to this bundle.
import { fileURLToPath } from 'node:url';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalogLoadStore } from '../adapters/outbound/dynamodb/dynamo-base-catalog-load.ts';
import { applyBaseCatalog } from '../application/apply-base-catalog.ts';
import { readBaseCatalogArtifact } from './base-catalog-load.ts';

export const handler = async () => {
  const table = process.env['TABLE_NAME'];
  if (!table) throw new Error('TABLE_NAME is required');
  const { version, items } = readBaseCatalogArtifact(fileURLToPath(new URL('.', import.meta.url)));
  const report = await applyBaseCatalog(new DynamoBaseCatalogLoadStore(createDocumentClient(), table), version, items);
  console.log(JSON.stringify({ msg: 'base catalog load', ...report, conflicts: report.conflicts.length }));
  return report;
};
