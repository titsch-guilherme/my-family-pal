import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-<service>-write` (injected by the IaC). */
  readonly tableName: string | undefined;
  /** Bus where the commands publish their events themselves (ADR-0094); without it, only the Pipe does. */
  readonly eventBusName?: string | undefined;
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
  /** E2E test accounts (ADR-0066): `undefined` where the capability does not exist (always in prod). */
  readonly testAccounts: TestAccountsConfig | undefined;
  /** E-mail and password sign-in (ADR-0071): every environment; the AppConfig flag decides whether it works. */
  readonly passwordSignIn: PasswordSignInConfig;
  /** By app client, the destinations of the web-app that app does not show (`MISSING_DESTINATIONS`, DEC-1268). */
  readonly missingDestinations?: Readonly<Record<string, ReadonlyArray<string>>> | undefined;
}

export interface PasswordSignInConfig {
  /** `cognito`: the environment's user pool; `memory`: local/test only. */
  readonly accounts: 'cognito' | 'memory';
  readonly userPoolId: string | undefined;
  /** Public client (no secret) the service calls `SignUp`, `ConfirmForgotPassword` and `ChangePassword` with. */
  readonly clientId: string | undefined;
  /** HMAC key of the sign-up signature and the code limit; empty until `withSecrets` reads `signingKeySecretId`. */
  readonly signingKey: string;
  readonly signingKeySecretId?: string;
  /** Sender of the "you already have an account" e-mail through SES (`MAIL_FROM`); none in local/test (memory). */
  readonly mailFrom?: string;
}

export const MIN_SIGNING_KEY_LENGTH = 32;
/** Development key of local/test runs only, published here on purpose. */
const LOCAL_SIGNING_KEY = 'local-sign-up-signing-key-not-a-secret-0000';

const passwordSignInConfig = (vars: Readonly<Record<string, string | undefined>>, local: boolean): PasswordSignInConfig => {
  const userPoolId = vars.USER_POOL_ID;
  const clientId = vars.PASSWORD_APP_CLIENT_ID;
  const signingKeySecretId = vars.SIGN_UP_KEY_SECRET_ID;
  const mailFrom = vars.MAIL_FROM;
  if (!local) {
    if (!userPoolId || !clientId || !signingKeySecretId || !mailFrom) {
      throw new Error('USER_POOL_ID, PASSWORD_APP_CLIENT_ID, SIGN_UP_KEY_SECRET_ID and MAIL_FROM are required outside local/test (ADR-0071).');
    }
    return { accounts: 'cognito', userPoolId, clientId, signingKey: '', signingKeySecretId, mailFrom };
  }
  return {
    accounts: userPoolId && clientId ? 'cognito' : 'memory',
    userPoolId,
    clientId,
    signingKey: signingKeySecretId ? '' : LOCAL_SIGNING_KEY,
    ...(signingKeySecretId ? { signingKeySecretId } : {}),
    ...(mailFrom ? { mailFrom } : {}),
  };
};

export interface TestAccountsConfig {
  /**
   * Secret compared with the `x-mfp-test-key` header (RN-IDF-TESTE-003). Empty while `keySecretId` is still to be
   * read: `withTestAccountKey` (main/secrets.ts) fills it at the cold start.
   */
  readonly key: string;
  /** Secrets Manager id of the key: the only source outside local/test, so the value is never a Lambda variable. */
  readonly keySecretId?: string;
  /** `cognito`: the environment's user pool; `memory`: local/test only. */
  readonly directory: 'cognito' | 'memory';
  readonly userPoolId: string | undefined;
}

/** Placeholder version until the texts exist (PQ-051); the clients send the version they showed. */
/** Acceptance version of the legal texts the landing publishes (RN-LND-LEGAL-004), single source in `@mfp/contracts`. */
export const DEFAULT_TERMS_VERSION: string = LEGAL.acceptanceVersion;

/** Notice of the data that leaves the app through the MCP (RN-IA-MCP-004). */
export const MCP_NOTICE_VERSION: number = LEGAL.mcpNotice.version;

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

export const MIN_TEST_KEY_LENGTH = 32;

/**
 * E2E test accounts exist only with `TEST_ACCOUNTS=enabled`, which prod refuses to start with (RN-IDF-TESTE-004):
 * the infrastructure never sets it there, and this is the second lock.
 */
const testAccountsConfig = (vars: Readonly<Record<string, string | undefined>>, env: string, local: boolean): TestAccountsConfig | undefined => {
  if (vars.TEST_ACCOUNTS === undefined || vars.TEST_ACCOUNTS === 'disabled') return undefined;
  if (vars.TEST_ACCOUNTS !== 'enabled') throw new Error(`Invalid TEST_ACCOUNTS: ${vars.TEST_ACCOUNTS}`);
  if (env === 'prod') throw new Error('TEST_ACCOUNTS=enabled is refused in prod (ADR-0066).');
  const userPoolId = vars.USER_POOL_ID;
  if (!userPoolId && !local) throw new Error('USER_POOL_ID is required with TEST_ACCOUNTS=enabled.');
  const directory = userPoolId ? 'cognito' : 'memory';
  const keySecretId = vars.TEST_ACCOUNT_KEY_SECRET_ID;
  if (!local) {
    // In AWS the key is read from Secrets Manager at the cold start; a key in a variable would show in the console.
    if (vars.TEST_ACCOUNT_KEY !== undefined) throw new Error('TEST_ACCOUNT_KEY is only allowed in local/test; use TEST_ACCOUNT_KEY_SECRET_ID.');
    if (!keySecretId) throw new Error('TEST_ACCOUNT_KEY_SECRET_ID is required with TEST_ACCOUNTS=enabled.');
    return { key: '', keySecretId, directory, userPoolId };
  }
  if (keySecretId) return { key: '', keySecretId, directory, userPoolId };
  const key = vars.TEST_ACCOUNT_KEY ?? '';
  if (key.length < MIN_TEST_KEY_LENGTH) throw new Error(`TEST_ACCOUNT_KEY needs at least ${MIN_TEST_KEY_LENGTH} characters with TEST_ACCOUNTS=enabled.`);
  return { key, directory, userPoolId };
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
    eventBusName: vars.EVENT_BUS_NAME,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    termsVersion: vars.TERMS_VERSION ?? DEFAULT_TERMS_VERSION,
    inviteBaseUrl: vars.INVITE_BASE_URL ?? INVITE_ORIGINS[env] ?? INVITE_ORIGINS.dev ?? '',
    ...tokenCipherConfig(vars, local),
    testAccounts: testAccountsConfig(vars, env, local),
    passwordSignIn: passwordSignInConfig(vars, local),
    missingDestinations: vars.MISSING_DESTINATIONS ? (JSON.parse(vars.MISSING_DESTINATIONS) as Record<string, string[]>) : undefined,
  };
};
