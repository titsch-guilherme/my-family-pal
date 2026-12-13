export type StoreKind = 'memory' | 'dynamodb';

/** Development secret of the email hash and link tokens: only in local/test (the IaC injects the real one). */
export const LOCAL_WAITLIST_SECRET = 'local-waitlist-secret-not-for-deployed-environments';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-lista-de-espera-write` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** HMAC secret of the email hash and of the link tokens (ADR-0037 §3). */
  readonly waitlistSecret: string;
  /** Public origin of the landing, base of the email links (`https://my-family-pal.com`). */
  readonly siteOrigin: string;
  /** `memory` (local/test) or `ses`. */
  readonly mailer: 'memory' | 'ses';
  readonly mailFrom: string | undefined;
  readonly sesConfigurationSet: string | undefined;
}

/** Reads the environment configuration (Lambda variables set in IaC) and validates dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME is required with STORE=dynamodb.');
  const waitlistSecret = vars.WAITLIST_SECRET ?? (local ? LOCAL_WAITLIST_SECRET : undefined);
  if (!waitlistSecret) throw new Error(`WAITLIST_SECRET is required outside local/test (env=${env}).`);
  const mailer = (vars.MAILER ?? (local ? 'memory' : 'ses')) as Config['mailer'];
  if (mailer !== 'memory' && mailer !== 'ses') throw new Error(`Invalid MAILER: ${String(mailer)}`);
  if (mailer === 'memory' && !local) throw new Error(`MAILER=memory is only allowed in local/test (env=${env}).`);
  if (mailer === 'ses' && (!vars.MAIL_FROM || !vars.SES_CONFIGURATION_SET)) throw new Error('MAIL_FROM and SES_CONFIGURATION_SET are required with MAILER=ses.');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    waitlistSecret,
    siteOrigin: vars.SITE_ORIGIN ?? 'http://localhost:4100',
    mailer,
    mailFrom: vars.MAIL_FROM,
    sesConfigurationSet: vars.SES_CONFIGURATION_SET,
  };
};
