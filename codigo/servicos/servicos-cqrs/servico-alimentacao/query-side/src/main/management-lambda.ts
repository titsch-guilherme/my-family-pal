import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBrandedProducts } from '../adapters/outbound/dynamodb/dynamo-read-model.ts';
import { DynamoCatalogBatches } from '../adapters/outbound/dynamodb/dynamo-catalog-batches.ts';
import { DynamoFoodSuggestions } from '../adapters/outbound/dynamodb/dynamo-food-suggestions.ts';
import { DynamoManagedBaseCatalog } from '../adapters/outbound/dynamodb/dynamo-managed-base-catalog.ts';
import { S3BatchReports } from '../adapters/outbound/s3/s3-batch-reports.ts';
import { loadConfig } from './config.ts';
import { buildManagementApp } from './management.ts';

// Lambda entry point of the operators' queries (management HTTP API, payload v2). The app is created once per instance.
const vars = await resolveSecretVariables(process.env);
const config = loadConfig(vars);
if (!config.writeTableName) throw new Error('WRITE_TABLE_NAME is required.');
const { BATCH_BUCKET: bucket } = vars;
if (!bucket) throw new Error('BATCH_BUCKET is required.');
const client = createDocumentClient();
const app = buildManagementApp(config, {
  ...awsAdminOptions(operatorEnvironment(vars)),
  claims: authorizerClaims,
  catalog: new DynamoManagedBaseCatalog(client, config.writeTableName),
  batches: new DynamoCatalogBatches(client, config.writeTableName),
  reports: new S3BatchReports(bucket),
  suggestions: new DynamoFoodSuggestions(client, config.writeTableName),
  ...(config.brandedTableName ? { brands: new DynamoBrandedProducts(client, config.brandedTableName) } : {}),
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
