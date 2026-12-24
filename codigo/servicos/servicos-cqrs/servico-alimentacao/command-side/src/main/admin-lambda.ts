import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoDirectory } from '../adapters/outbound/dynamodb/dynamo-directory.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoReveals } from '../adapters/outbound/dynamodb/dynamo-reveals.ts';
import { DynamoBaseCatalog, DynamoWriteStore } from '../adapters/outbound/dynamodb/dynamo-write-store.ts';
import { buildAdminApp } from './admin-app.ts';
import { loadConfig } from './config.ts';

// Lambda entry point of the management commands, on the API of the backoffice.
const variables = await resolveSecretVariables(process.env);
const config = loadConfig(variables);
if (!config.tableName || !config.readTableName) throw new Error('TABLE_NAME and READ_TABLE_NAME are required by the management commands.');

const client = createDocumentClient();
const app = buildAdminApp({
  config,
  store: new DynamoWriteStore(client, config.tableName),
  baseCatalog: new DynamoBaseCatalog(client, config.tableName),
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
