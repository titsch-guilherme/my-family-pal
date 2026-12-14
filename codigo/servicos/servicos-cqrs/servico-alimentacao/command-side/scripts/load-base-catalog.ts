// Applies the base food catalog artifact (codigo/ferramentas-de-carga/alimentos/artefato, ADR-0074) to the write
// table of the local full profile, the same way the deploy does in dev and prod (Lambda `base-catalog-load`). The
// synthetic seed (seed/base-catalog.json) stays only in the in-memory profile.
//
//   node scripts/load-base-catalog.ts --table mfp-local-servico-alimentacao-write --endpoint http://127.0.0.1:4566
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { DynamoBaseCatalogLoadStore } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-load.ts';
import { applyBaseCatalog } from '../src/application/apply-base-catalog.ts';
import { readBaseCatalogArtifact } from '../src/main/base-catalog-load.ts';

const { values } = parseArgs({ options: { table: { type: 'string' }, endpoint: { type: 'string' } } });
if (!values.table || !values.endpoint) throw new Error('usage: --table <write table> --endpoint <local url>');
if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(values.endpoint)) throw new Error('only the local environment: dev and prod get the load at deploy (ADR-0074).');

const client = DynamoDBDocumentClient.from(new DynamoDBClient({ endpoint: values.endpoint }), { marshallOptions: { removeUndefinedValues: true } });
const { version, items } = readBaseCatalogArtifact(fileURLToPath(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/', import.meta.url)));
const report = await applyBaseCatalog(new DynamoBaseCatalogLoadStore(client, values.table), version, items);
console.log(`base catalog ${version}: ${report.status}, ${report.written} written, ${report.unchanged} unchanged, ${report.deactivated} deactivated, ${report.conflicts.length} conflicts`);
