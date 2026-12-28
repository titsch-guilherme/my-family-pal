import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-<service>-read` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Command side's table, read by the projector (`WRITE_TABLE_NAME`, injected by the IaC). */
  readonly writeTableName: string | undefined;
  /**
   * Terms of Use / Privacy Policy version in force (RN-IDF-AUTH-011), the same one the command side accepts in
   * RegisterUserAccount (`TERMS_VERSION`, default `legal-versions.json`). GetMyContext returns it so the apps decide by it.
   */
  readonly termsVersion: string;
  /** Origin of invite links (RN-IDF-CONVITE-006), the same as the command side's. */
  readonly inviteBaseUrl: string;
  /** Invite token decryption (ADR-0041): `kms` in AWS, `local` only in local/test. */
  readonly tokenCipher: 'kms' | 'local';
  readonly inviteTokenKmsKeyId: string | undefined;
  readonly inviteTokenLocalKey: string | undefined;
  /** `MCP_SERVER_URL`: only where the MCP server of the members is published (ADR-0084). */
  readonly mcp: { readonly serverUrl: string | undefined; readonly noticeVersion: number };
}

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
  const writeTableName = vars.WRITE_TABLE_NAME ?? tableName?.replace(/-read$/, '-write');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3001),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    writeTableName,
    termsVersion: vars.TERMS_VERSION ?? LEGAL.acceptanceVersion,
    inviteBaseUrl: vars.INVITE_BASE_URL ?? INVITE_ORIGINS[env] ?? INVITE_ORIGINS.dev ?? '',
    ...tokenCipherConfig(vars, local),
    mcp: { serverUrl: vars.MCP_SERVER_URL || (local ? 'http://localhost:4030/mcp' : undefined), noticeVersion: LEGAL.mcpNotice.version },
  };
};
