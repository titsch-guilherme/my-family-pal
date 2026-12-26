import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalogStore } from '../adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { OwnersWithBrands } from '../adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoCatalogBatchStore } from '../adapters/outbound/dynamodb/dynamo-catalog-batch-store.ts';
import { DynamoFoodSuggestions } from '../adapters/outbound/dynamodb/dynamo-food-suggestions.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { S3BatchFiles } from '../adapters/outbound/s3/s3-batch-files.ts';
import { SqsBatchQueue } from '../adapters/outbound/sqs/sqs-batch-queue.ts';
import { batchResources } from './batch-resources.ts';
import { loadConfig } from './config.ts';
import { buildManagementApp } from './management.ts';

// Lambda entry point of the operators' commands (management HTTP API, payload v2). The app is created once per instance.
const vars = await resolveSecretVariables(process.env);
const config = loadConfig(vars);
if (!config.tableName) throw new Error('TABLE_NAME is required.');
const { bucket, queueUrl } = batchResources(vars);
const client = createDocumentClient();
const catalog = new DynamoBaseCatalogStore(client, config.tableName);
const app = buildManagementApp(config, {
  ...awsAdminOptions(operatorEnvironment(vars)),
  claims: authorizerClaims,
  catalog,
  ...(config.brandedTableName ? { owners: new OwnersWithBrands(catalog, client, config.brandedTableName) } : {}),
  batches: new DynamoCatalogBatchStore(client, config.tableName),
  files: new S3BatchFiles(bucket),
  queue: new SqsBatchQueue(queueUrl),
  suggestions: new DynamoFoodSuggestions(client, config.tableName),
  idempotencyStore: new DynamoIdempotencyStore(client, config.tableName),
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
