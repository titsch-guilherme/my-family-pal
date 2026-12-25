import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { S3Exports } from '@mfp/service-kit/data-export/aws';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { CognitoSignInDirectory } from '../adapters/outbound/cognito/cognito-sign-in-directory.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoAccessLog } from '../adapters/outbound/dynamodb/dynamo-access-log.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoIdentityRepository } from '../adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { DynamoRevealStore } from '../adapters/outbound/dynamodb/dynamo-reveal-store.ts';
import { buildAdminApp } from './admin-app.ts';

// Lambda entry point of the management commands, on the API of the backoffice. It has no part in the sign-in of the
// families, so it reads its own few variables instead of the whole `loadConfig`.
const variables = await resolveSecretVariables(process.env);
const { SERVICE_ENV, SERVICE_VERSION, TABLE_NAME, READ_TABLE_NAME, USER_POOL_ID, APP_CLIENTS, EXPORT_BUCKET, LOG_LEVEL, PSEUDONYM_SECRET } = variables;
if (!SERVICE_ENV || !TABLE_NAME || !READ_TABLE_NAME || !USER_POOL_ID || !APP_CLIENTS || !EXPORT_BUCKET) {
  throw new Error('SERVICE_ENV, TABLE_NAME, READ_TABLE_NAME, USER_POOL_ID, APP_CLIENTS and EXPORT_BUCKET are required by the management commands.');
}

const client = createDocumentClient();
const app = buildAdminApp({
  config: { env: SERVICE_ENV, version: SERVICE_VERSION ?? 'dev', logLevel: LOG_LEVEL, pseudonymSecret: PSEUDONYM_SECRET },
  repo: new DynamoIdentityRepository(client, TABLE_NAME),
  sessions: new CognitoSignInDirectory(USER_POOL_ID),
  accesses: new DynamoAccessLog(client, READ_TABLE_NAME, Object.keys(JSON.parse(APP_CLIENTS) as object)),
  reveals: new DynamoRevealStore(client, TABLE_NAME),
  exports: new S3Exports(EXPORT_BUCKET),
  idempotencyStore: new DynamoIdempotencyStore(client, TABLE_NAME),
  admin: {
    ...awsAdminOptions(operatorEnvironment(variables)),
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  },
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
