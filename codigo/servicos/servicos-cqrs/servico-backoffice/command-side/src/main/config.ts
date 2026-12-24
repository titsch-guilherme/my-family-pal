import type { Channel } from '../ports/backoffice.ts';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: 'memory' | 'dynamodb';
  /** Operators' pool of the environment (`mfp-<env>-backoffice`). */
  readonly userPoolId: string | undefined;
  readonly controlTable: string | undefined;
  readonly auditTable: string | undefined;
  /** Channel of each app client of the pool (`OPERATOR_CLIENTS`, JSON). */
  readonly channels: Readonly<Record<string, Channel>>;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

/** Reads the environment configuration (Lambda variables set in IaC) and validates dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = vars.STORE ?? (local ? 'memory' : 'dynamodb');
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${store}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  if (store === 'dynamodb') {
    const missing = ['USER_POOL_ID', 'CONTROL_TABLE', 'AUDIT_TABLE', 'OPERATOR_CLIENTS'].filter((name) => !vars[name]);
    if (missing.length > 0) throw new Error(`${missing.join(', ')} required with STORE=dynamodb.`);
  }
  return {
    env,
    store,
    userPoolId: vars.USER_POOL_ID,
    controlTable: vars.CONTROL_TABLE,
    auditTable: vars.AUDIT_TABLE,
    channels: JSON.parse(vars.OPERATOR_CLIENTS ?? '{}') as Record<string, Channel>,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
