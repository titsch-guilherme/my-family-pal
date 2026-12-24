import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { DynamoReveals, awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { CatalogWithBrands } from '../adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoDirectory } from '../adapters/outbound/dynamodb/dynamo-directory.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoBaseCatalog, DynamoWriteStore } from '../adapters/outbound/dynamodb/dynamo-write-store.ts';
import type { BaseFood } from '../domain/food.ts';
import { buildAdminApp } from './admin-app.ts';
import { loadConfig } from './config.ts';

// Lambda entry point of the management commands, on the API of the backoffice.
const variables = await resolveSecretVariables(process.env);
const config = loadConfig(variables);
if (!config.tableName || !config.readTableName) throw new Error('TABLE_NAME and READ_TABLE_NAME are required by the management commands.');

const client = createDocumentClient();
const base = new DynamoBaseCatalog<BaseFood>(client, config.tableName);
const app = buildAdminApp({
  config,
  store: new DynamoWriteStore(client, config.tableName),
  baseCatalog: config.brandedTableName ? new CatalogWithBrands(base, client, config.brandedTableName) : base,
  directory: new DynamoDirectory(client, config.readTableName),
  reveals: new DynamoReveals(client, config.readTableName),
  idempotencyStore: new DynamoIdempotencyStore(client, config.tableName),
  admin: {
    ...awsAdminOptions(operatorEnvironment(variables)),
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  },
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
