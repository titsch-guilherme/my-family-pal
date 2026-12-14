import { createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createAccountErasureHandler } from '../adapters/inbound/sqs/account-erasure-handler.ts';
import { CognitoSignInDirectory } from '../adapters/outbound/cognito/cognito-sign-in-directory.ts';
import { createAccountErasure } from '../application/account-erasure.ts';
import { SERVICE_NAME } from '../service-info.ts';

// Lambda of the account erasure: SQS (rule `mfp.family.UserAccountDeleted.*`) -> user pool (RN-IDF-AUTH-010,
// cr01 IDF-001). Its role only lists and deletes users of the pool; it touches no table.
// The pseudonymization secret is read at the cold start, by its id (cr01 TRV-009).
const vars = await resolveSecretVariables(process.env);
const userPoolId = vars.USER_POOL_ID;
if (!userPoolId) throw new Error('USER_POOL_ID is required by the account erasure.');
const env = vars.SERVICE_ENV ?? 'local';
if (env === 'prod' && !vars.PSEUDONYM_SECRET) throw new Error('PSEUDONYM_SECRET is required in prod.');

const worker = createWorker({
  service: `${SERVICE_NAME}-account-erasure`,
  metricsService: SERVICE_NAME,
  side: 'command',
  env,
  version: vars.SERVICE_VERSION ?? 'dev',
  ...(vars.LOG_LEVEL ? { logLevel: vars.LOG_LEVEL } : {}),
  ...(vars.PSEUDONYM_SECRET ? { pseudonymSecret: vars.PSEUDONYM_SECRET } : {}),
});

export const handler = createAccountErasureHandler(createAccountErasure(new CognitoSignInDirectory(userPoolId)), worker);
