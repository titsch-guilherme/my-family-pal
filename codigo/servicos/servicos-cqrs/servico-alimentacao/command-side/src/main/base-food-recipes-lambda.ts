import { createWorker, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createBaseFoodRecipesHandler } from '../adapters/inbound/sqs/base-food-recipes-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { CatalogWithBrands } from '../adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoBaseFoodUsage } from '../adapters/outbound/dynamodb/dynamo-base-food-usage.ts';
import { DynamoBaseCatalog, DynamoWriteStore } from '../adapters/outbound/dynamodb/dynamo-write-store.ts';
import { recomputeBaseFoodRecipes } from '../application/base-food-recipes.ts';
import type { BaseFood } from '../domain/food.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { loadConfig } from './config.ts';

// Lambda entry point: the composite foods and recipes that use a corrected item of the base catalog (RN-BKO-CATBASE-004).
const config = loadConfig(await resolveSecretVariables(process.env));
if (!config.tableName) throw new Error('TABLE_NAME is required.');
const client = createDocumentClient();
const base = new DynamoBaseCatalog<BaseFood>(client, config.tableName);

export const handler = createBaseFoodRecipesHandler(
  recomputeBaseFoodRecipes({
    store: new DynamoWriteStore(client, config.tableName),
    // The other ingredients of the recipe may be branded products (RF-ALI-ALIMENTO-020).
    baseCatalog: config.brandedTableName ? new CatalogWithBrands(base, client, config.brandedTableName) : base,
    usage: new DynamoBaseFoodUsage(client, config.tableName),
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  }),
  createWorker({
    service: `${SERVICE_NAME}-base-food-recipes`,
    metricsService: SERVICE_NAME,
    side: 'command',
    env: config.env,
    version: config.version,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
  }),
);
