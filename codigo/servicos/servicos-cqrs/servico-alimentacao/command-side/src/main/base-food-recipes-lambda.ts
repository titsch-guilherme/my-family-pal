import { createWorker, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createBaseFoodRecipesHandler } from '../adapters/inbound/sqs/base-food-recipes-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoRecipeUsage } from '../adapters/outbound/dynamodb/dynamo-recipe-usage.ts';
import { DynamoBaseCatalog, DynamoWriteStore } from '../adapters/outbound/dynamodb/dynamo-write-store.ts';
import { recomputeBaseFoodRecipes } from '../application/base-food-recipes.ts';
import type { BaseFood } from '../domain/food.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { loadConfig } from './config.ts';

// Lambda entry point: the recipes that use a corrected item of the base catalog (RN-BKO-CATBASE-004).
const config = loadConfig(await resolveSecretVariables(process.env));
if (!config.tableName) throw new Error('TABLE_NAME is required.');
const client = createDocumentClient();

export const handler = createBaseFoodRecipesHandler(
  recomputeBaseFoodRecipes({
    store: new DynamoWriteStore(client, config.tableName),
    baseCatalog: new DynamoBaseCatalog<BaseFood>(client, config.tableName),
    usage: new DynamoRecipeUsage(client, config.tableName),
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
