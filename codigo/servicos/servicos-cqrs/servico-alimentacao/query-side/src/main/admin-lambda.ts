import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalog, DynamoReadModel } from '../adapters/outbound/dynamodb/dynamo-read-model.ts';
import { lazyIndex } from '../adapters/outbound/search/packaged-index.ts';
import { buildAdminApp } from './admin-app.ts';
import { loadConfig } from './config.ts';

// Lambda entry point of the management queries, on the API of the backoffice.
const variables = await resolveSecretVariables(process.env);
const config = loadConfig(variables);
if (!config.tableName || !config.writeTableName) throw new Error('TABLE_NAME and WRITE_TABLE_NAME are required by the management queries.');

const client = createDocumentClient();
const app = buildAdminApp({
  config,
  views: new DynamoReadModel(client, config.tableName),
  baseCatalog: new DynamoBaseCatalog(client, config.writeTableName, lazyIndex()),
  admin: {
    ...awsAdminOptions(operatorEnvironment(variables)),
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  },
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
