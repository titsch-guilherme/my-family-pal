import { authorizerClaims } from '@mfp/admin-kit';
import { awsAdminOptions, operatorEnvironment } from '@mfp/admin-kit/aws';
import { ulid } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { DynamoControlsStore } from '../adapters/outbound/dynamodb/admin/dynamo-controls-store.ts';
import { DynamoSettingsStore } from '../adapters/outbound/dynamodb/admin/dynamo-settings-store.ts';
import { DynamoUsageLedger } from '../adapters/outbound/dynamodb/admin/dynamo-usage-ledger.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import type { AdminContainer } from './admin-app.ts';

/** Composition of the two Lambdas of the management operations. */
export const awsAdminContainer = async (): Promise<AdminContainer> => {
  const vars = await resolveSecretVariables(process.env);
  if (!vars.TABLE_NAME || !vars.SERVICE_ENV) throw new Error('TABLE_NAME and SERVICE_ENV are required by the management operations.');
  if (vars.SERVICE_ENV === 'prod' && !vars.PSEUDONYM_SECRET) throw new Error('PSEUDONYM_SECRET is required in prod.');
  const documents = createDocumentClient();
  return {
    env: vars.SERVICE_ENV,
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    claims: authorizerClaims,
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
    ...awsAdminOptions(operatorEnvironment(vars)),
    settings: new DynamoSettingsStore(documents, vars.TABLE_NAME),
    controls: new DynamoControlsStore(documents, vars.TABLE_NAME),
    usage: new DynamoUsageLedger(documents, vars.TABLE_NAME),
  };
};
