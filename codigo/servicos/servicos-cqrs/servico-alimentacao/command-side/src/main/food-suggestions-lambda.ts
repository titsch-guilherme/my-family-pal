import { createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createFoodSuggestionsHandler } from '../adapters/inbound/sqs/food-suggestions-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalogStore } from '../adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { OwnersWithBrands } from '../adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoFoodSuggestions } from '../adapters/outbound/dynamodb/dynamo-food-suggestions.ts';
import { DynamoWriteStore } from '../adapters/outbound/dynamodb/dynamo-write-store.ts';
import { collectSuggestion } from '../application/food-suggestions.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { loadConfig } from './config.ts';

// Lambda entry point: the products the families register, for the operators' queue (RF-BKO-CATBASE-006).
const config = loadConfig(await resolveSecretVariables(process.env));
if (!config.tableName) throw new Error('TABLE_NAME is required.');
const client = createDocumentClient();
const base = new DynamoBaseCatalogStore(client, config.tableName);

export const handler = createFoodSuggestionsHandler(
  collectSuggestion({
    store: new DynamoWriteStore(client, config.tableName),
    catalog: config.brandedTableName ? new OwnersWithBrands(base, client, config.brandedTableName) : base,
    suggestions: new DynamoFoodSuggestions(client, config.tableName),
    clock: { now: () => new Date() },
  }),
  createWorker({
    service: `${SERVICE_NAME}-food-suggestions`,
    metricsService: SERVICE_NAME,
    side: 'command',
    env: config.env,
    version: config.version,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
  }),
);
