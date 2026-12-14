// Loads the synthetic base catalog (seed/base-catalog.json) into the write table, partition `CATALOG#base`
// (ADR-0046). For the local full profile and dev only: in prod the base catalog comes from the initial load of
// RF-ALI-ALIMENTO-017 (USDA / Open Food Facts), never from this synthetic file.
//
//   node scripts/load-base-catalog.ts --table mfp-local-servico-alimentacao-write --endpoint http://127.0.0.1:4566
//   node scripts/load-base-catalog.ts --table mfp-dev-alimentacao-write            (AWS profile of dev)
import { parseArgs } from 'node:util';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { BatchWriteCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import baseSeed from '../../seed/base-catalog.json' with { type: 'json' };
import { BASE_PK } from '../src/adapters/outbound/dynamodb/dynamo-write-store.ts';

const { values } = parseArgs({ options: { table: { type: 'string' }, endpoint: { type: 'string' } } });
if (!values.table) throw new Error('usage: --table <write table> [--endpoint <url>]');
if (/-prod-/.test(values.table)) throw new Error('the synthetic base catalog is never loaded in prod (RF-ALI-ALIMENTO-017).');

const client = DynamoDBDocumentClient.from(new DynamoDBClient(values.endpoint ? { endpoint: values.endpoint } : {}));
const items = baseSeed.items.map((food) => ({ PK: BASE_PK, SK: `FOOD#${food.foodId}`, entity: 'BaseFood', data: food }));
for (let i = 0; i < items.length; i += 25) {
  await client.send(new BatchWriteCommand({ RequestItems: { [values.table]: items.slice(i, i + 25).map((Item) => ({ PutRequest: { Item } })) } }));
}
console.log(`base catalog: ${items.length} item(s) written to ${values.table}`);
