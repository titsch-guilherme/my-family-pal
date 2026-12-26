import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { DynamoAuditReader, awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { S3Exports } from '@mfp/service-kit/data-export/aws';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoReadModel } from '../adapters/outbound/dynamodb/dynamo-read-model.ts';
import { DynamoTimeline } from '../adapters/outbound/dynamodb/dynamo-timeline.ts';
import type { Device } from '../application/admin-records.ts';
import { buildAdminApp } from './admin-app.ts';
import { loadConfig } from './config.ts';

// Lambda entry point of the management queries, on the API of the backoffice.
const variables = await resolveSecretVariables(process.env);
const config = loadConfig(variables);
const { APP_CLIENTS, EXPORT_BUCKET, TIMELINE_TABLE } = variables;
if (!config.tableName || !APP_CLIENTS || !EXPORT_BUCKET || !TIMELINE_TABLE) throw new Error('TABLE_NAME, APP_CLIENTS, EXPORT_BUCKET and TIMELINE_TABLE are required by the management queries.');
const operators = operatorEnvironment(variables);
const client = createDocumentClient();

const app = buildAdminApp({
  config,
  directory: new DynamoReadModel(client, config.tableName),
  exports: new S3Exports(EXPORT_BUCKET),
  devices: JSON.parse(APP_CLIENTS) as Record<string, Device>,
  timeline: new DynamoTimeline(client, TIMELINE_TABLE),
  trail: new DynamoAuditReader(client, operators.auditTable),
  admin: {
    ...awsAdminOptions(operators),
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  },
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
