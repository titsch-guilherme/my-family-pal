import type { Channel } from '../ports/backoffice.ts';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: 'memory' | 'dynamodb';
  /** Operators' pool of the environment (`mfp-<env>-backoffice`). */
  readonly userPoolId: string | undefined;
  readonly controlTable: string | undefined;
  readonly auditTable: string | undefined;
  /** Bucket of the exported files. */
  readonly exportBucket: string | undefined;
  /** Channel of each app client of the pool (`OPERATOR_CLIENTS`, JSON). */
  readonly channels: Readonly<Record<string, Channel>>;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Key of the E2E test operators (DEC-1205); `undefined` where they do not exist, always in prod. */
  readonly testOperatorKey: string | undefined;
}

const MIN_TEST_KEY_LENGTH = 32;

const testOperatorKey = (vars: Readonly<Record<string, string | undefined>>, env: string): string | undefined => {
  if ((vars.TEST_OPERATORS ?? 'disabled') === 'disabled') return undefined;
  if (vars.TEST_OPERATORS !== 'enabled') throw new Error(`Invalid TEST_OPERATORS: ${vars.TEST_OPERATORS}`);
  if (env === 'prod') throw new Error('TEST_OPERATORS=enabled is refused in prod (DEC-1205).');
  const key = vars.TEST_OPERATOR_KEY ?? '';
  if (key.length < MIN_TEST_KEY_LENGTH) throw new Error(`TEST_OPERATOR_KEY needs at least ${MIN_TEST_KEY_LENGTH} characters.`);
  return key;
};

/** Reads the environment configuration (Lambda variables set in IaC) and validates dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = vars.STORE ?? (local ? 'memory' : 'dynamodb');
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${store}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  if (store === 'dynamodb') {
    const missing = ['USER_POOL_ID', 'CONTROL_TABLE', 'AUDIT_TABLE', 'EXPORT_BUCKET', 'OPERATOR_CLIENTS'].filter((name) => !vars[name]);
    if (missing.length > 0) throw new Error(`${missing.join(', ')} required with STORE=dynamodb.`);
  }
  return {
    env,
    store,
    userPoolId: vars.USER_POOL_ID,
    controlTable: vars.CONTROL_TABLE,
    auditTable: vars.AUDIT_TABLE,
    exportBucket: vars.EXPORT_BUCKET,
    channels: JSON.parse(vars.OPERATOR_CLIENTS ?? '{}') as Record<string, Channel>,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    testOperatorKey: testOperatorKey(vars, env),
  };
};
