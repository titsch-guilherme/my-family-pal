import type { CognitoAuthConfig } from '../adapters/outbound/auth/cognito-authenticator.ts';

export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-agente` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  /** Origin of the CQRS services (`https://<api of the environment>`): the only host the agent calls with the token. */
  readonly apiBaseUrl: string;
  /** Required outside local/test. */
  readonly cognito: CognitoAuthConfig | undefined;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

type Vars = Readonly<Record<string, string | undefined>>;

const cognitoOf = (vars: Vars): CognitoAuthConfig | undefined => {
  const clientIds = (vars.COGNITO_CLIENT_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!vars.COGNITO_USER_POOL_ID || clientIds.length === 0) return undefined;
  return { userPoolId: vars.COGNITO_USER_POOL_ID, clientIds, requiredScope: vars.REQUIRED_SCOPE || undefined };
};

/** Reads the environment configuration (set in IaC) and refuses dangerous combinations. */
export const loadConfig = (vars: Vars): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  if (store === 'dynamodb' && !vars.TABLE_NAME) throw new Error('TABLE_NAME is required with STORE=dynamodb.');

  const apiBaseUrl = vars.API_BASE_URL ?? (local ? 'http://127.0.0.1:4000' : undefined);
  if (!apiBaseUrl) throw new Error('API_BASE_URL is required.');
  if (!local && new URL(apiBaseUrl).protocol !== 'https:') throw new Error('API_BASE_URL must be https outside local/test.');

  const cognito = cognitoOf(vars);
  if (!local && !cognito) throw new Error('COGNITO_USER_POOL_ID and COGNITO_CLIENT_IDS are required outside local/test.');
  return {
    env,
    store,
    tableName: vars.TABLE_NAME,
    port: Number(vars.PORT ?? 8080),
    apiBaseUrl,
    cognito,
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
