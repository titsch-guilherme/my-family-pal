import { createWorker, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createCatalogBatchHandler } from '../adapters/inbound/sqs/catalog-batch-handler.ts';
import { lineShape } from '../adapters/outbound/contract/line-shape.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalogStore } from '../adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { DynamoCatalogBatchStore } from '../adapters/outbound/dynamodb/dynamo-catalog-batch-store.ts';
import { S3BatchFiles } from '../adapters/outbound/s3/s3-batch-files.ts';
import { SqsBatchQueue } from '../adapters/outbound/sqs/sqs-batch-queue.ts';
import { catalogBatchWorker } from '../application/catalog-batch-worker.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { batchResources } from './batch-resources.ts';
import { loadConfig } from './config.ts';

// Lambda entry point of the batches of the base catalog (SQS, one slice per message; ADR-0061 item 6).
const vars = await resolveSecretVariables(process.env);
const config = loadConfig(vars);
if (!config.tableName) throw new Error('TABLE_NAME is required.');
const { bucket, queueUrl } = batchResources(vars);
const client = createDocumentClient();

export const handler = createCatalogBatchHandler(
  catalogBatchWorker({
    catalog: new DynamoBaseCatalogStore(client, config.tableName),
    batches: new DynamoCatalogBatchStore(client, config.tableName),
    files: new S3BatchFiles(bucket),
    queue: new SqsBatchQueue(queueUrl),
    shape: lineShape,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  }),
  createWorker({
    service: `${SERVICE_NAME}-catalog-batch`,
    metricsService: SERVICE_NAME,
    side: 'command',
    env: config.env,
    version: config.version,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
  }),
);
