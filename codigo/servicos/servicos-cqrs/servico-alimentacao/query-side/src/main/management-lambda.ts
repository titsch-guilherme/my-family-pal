import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoManagedBaseCatalog } from '../adapters/outbound/dynamodb/dynamo-managed-base-catalog.ts';
import { loadConfig } from './config.ts';
import { buildManagementApp } from './management.ts';

// Lambda entry point of the operators' queries (management HTTP API, payload v2). The app is created once per instance.
const vars = await resolveSecretVariables(process.env);
const config = loadConfig(vars);
if (!config.writeTableName) throw new Error('WRITE_TABLE_NAME is required.');
const app = buildManagementApp(config, {
  ...awsAdminOptions(operatorEnvironment(vars)),
  claims: authorizerClaims,
  catalog: new DynamoManagedBaseCatalog(createDocumentClient(), config.writeTableName),
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
