import { operatorEnvironment, type OperatorEnvironment } from '@mfp/admin-kit/aws';
import type { RegisteredClient } from '../ports/backoffice.ts';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: 'memory' | 'dynamodb';
  /** Pool, tables and app clients of the operators; `undefined` with the memory store. */
  readonly operators: OperatorEnvironment | undefined;
  /** MCP clients of the pool, by app client, for the operator to read. */
  readonly mcpClients: Readonly<Record<string, RegisteredClient>>;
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
  return {
    env,
    store,
    operators: store === 'dynamodb' ? operatorEnvironment(vars) : undefined,
    mcpClients: JSON.parse(vars.MCP_CLIENTS || '{}') as Record<string, RegisteredClient>,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    testOperatorKey: testOperatorKey(vars, env),
  };
};
