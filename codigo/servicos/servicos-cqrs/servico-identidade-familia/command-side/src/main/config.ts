import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-<service>-write` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Terms of Use / Privacy Policy version in force (RN-IDF-AUTH-011; texts still to be written, PQ-051). */
  readonly termsVersion: string;
  /** Origin of invite links (RN-IDF-CONVITE-006): the environment's own domain. */
  readonly inviteBaseUrl: string;
  /** Invite token encryption (ADR-0041): `kms` in AWS, `local` only in local/test. */
  readonly tokenCipher: 'kms' | 'local';
  readonly inviteTokenKmsKeyId: string | undefined;
  readonly inviteTokenLocalKey: string | undefined;
}

/** Placeholder version until the texts exist (PQ-051); the clients send the version they showed. */
/** Acceptance version of the legal texts the landing publishes (RN-LND-LEGAL-004), single source in `@mfp/contracts`. */
export const DEFAULT_TERMS_VERSION: string = LEGAL.acceptanceVersion;

const INVITE_ORIGINS: Readonly<Record<string, string>> = {
  prod: 'https://my-family-pal.com',
  dev: 'https://dev.my-family-pal.com',
  local: 'http://localhost:4000',
  test: 'https://test.my-family-pal.invalid',
};

/** `TOKEN_CIPHER=local` is refused outside local/test; AWS environments need the KMS key id (ADR-0041). */
const tokenCipherConfig = (vars: Readonly<Record<string, string | undefined>>, local: boolean) => {
  const tokenCipher = (vars.TOKEN_CIPHER ?? (local ? 'local' : 'kms')) as 'kms' | 'local';
  if (tokenCipher !== 'kms' && tokenCipher !== 'local') throw new Error(`Invalid TOKEN_CIPHER: ${String(tokenCipher)}`);
  if (tokenCipher === 'local' && !local) throw new Error('TOKEN_CIPHER=local is only allowed in local/test.');
  if (tokenCipher === 'kms' && !vars.INVITE_TOKEN_KMS_KEY_ID) throw new Error('INVITE_TOKEN_KMS_KEY_ID is required with TOKEN_CIPHER=kms.');
  return { tokenCipher, inviteTokenKmsKeyId: vars.INVITE_TOKEN_KMS_KEY_ID, inviteTokenLocalKey: vars.INVITE_TOKEN_LOCAL_KEY };
};

/** Reads the environment configuration (Lambda variables set in IaC) and validates dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME is required with STORE=dynamodb.');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    termsVersion: vars.TERMS_VERSION ?? DEFAULT_TERMS_VERSION,
    inviteBaseUrl: vars.INVITE_BASE_URL ?? INVITE_ORIGINS[env] ?? INVITE_ORIGINS.dev ?? '',
    ...tokenCipherConfig(vars, local),
  };
};
