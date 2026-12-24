import awsLambdaFastify from '@fastify/aws-lambda';
import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { LAMBDA_OPTIONS, ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoIdentityRepository } from '../adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { DynamoRevealStore } from '../adapters/outbound/dynamodb/dynamo-reveal-store.ts';
import { buildAdminApp } from './admin-app.ts';

// Lambda entry point of the management commands, on the API of the backoffice. It has no part in the sign-in of the
// families, so it reads its own few variables instead of the whole `loadConfig`.
const variables = await resolveSecretVariables(process.env);
const { SERVICE_ENV, SERVICE_VERSION, TABLE_NAME, LOG_LEVEL, PSEUDONYM_SECRET } = variables;
if (!SERVICE_ENV || !TABLE_NAME) throw new Error('SERVICE_ENV and TABLE_NAME are required by the management commands.');

const client = createDocumentClient();
const app = buildAdminApp({
  config: { env: SERVICE_ENV, version: SERVICE_VERSION ?? 'dev', logLevel: LOG_LEVEL, pseudonymSecret: PSEUDONYM_SECRET },
  families: new DynamoIdentityRepository(client, TABLE_NAME),
  reveals: new DynamoRevealStore(client, TABLE_NAME),
  idempotencyStore: new DynamoIdempotencyStore(client, TABLE_NAME),
  admin: {
    ...awsAdminOptions(operatorEnvironment(variables)),
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
  },
});

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
