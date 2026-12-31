import { DEFAULT_SECRET_VARIABLES, resolveSecretVariables, type SecretReader } from '@mfp/service-kit/secrets';
import { SERVICE_NAME } from '../service-info.ts';

export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (ambiente é parâmetro). */
  readonly env: string;
  readonly store: StoreKind;
  /** Tabela `mfp-<env>-<servico>-write` (injetada pelo IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Query side's `-read` table, where the projector keeps the family projection (`READ_TABLE_NAME`). */
  readonly readTableName: string | undefined;
  /** Key of the links and tokens of connected calendars (ADR-0088): KMS in AWS, a random one in local/test. */
  readonly calendarKeyId: string | undefined;
  /** Queue of the calendar synchronization; without it, in local/test, nobody is told. */
  readonly syncQueueUrl: string | undefined;
  /** Key of the titles of the reminders, which only the notifications service decrypts (ADR-0089), and the queue of the
   * reminders: the function that plans them has both. */
  readonly reminderKeyId: string | undefined;
  readonly reminderQueueUrl: string | undefined;
  /** OAuth client of the calendars, apart from the one of the sign-in (ADR-0088). Without it nobody connects an account. */
  readonly google: { readonly clientId: string; readonly clientSecret: string; readonly returnUrl: string } | undefined;
}

type Vars = Readonly<Record<string, string | undefined>>;

/** There is no such secret, it has no value or this function may not read it: trying again does not help. */
const MISSING = new Set(['ResourceNotFoundException', 'AccessDeniedException', 'DecryptionFailure', 'Error']);

/**
 * The secrets the IaC passes by name. Without the one of the Google client, only the Google calendars are off: the tasks
 * of every family do not depend on it (DEC-1260).
 */
export const readSecrets = async (vars: Vars, read?: SecretReader, report: (line: string) => void = (line) => void process.stderr.write(`${line}\n`)): Promise<Vars> => {
  const known = await resolveSecretVariables(vars, DEFAULT_SECRET_VARIABLES, read);
  try {
    return await resolveSecretVariables(known, ['GOOGLE_CALENDAR_CLIENT_SECRET'], read);
  } catch (error) {
    const problem = error instanceof Error ? error.name : 'Error';
    if (!MISSING.has(problem)) throw error;
    report(JSON.stringify({ level: 'error', service: SERVICE_NAME, operation: 'google-calendar-secret', problem, msg: 'The secret of the Google client could not be read: the Google calendars are off.' }));
    return { ...known, GOOGLE_CALENDAR_CLIENT_ID: undefined };
  }
};

/** Lê a configuração do ambiente (variáveis do Lambda definidas no IaC) e valida combinações perigosas. */
export const loadConfig = (vars: Vars): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`STORE inválido: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory só é permitido em local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME é obrigatório com STORE=dynamodb.');
  const { GOOGLE_CALENDAR_CLIENT_ID: clientId, GOOGLE_CALENDAR_CLIENT_SECRET: clientSecret, GOOGLE_CALENDAR_RETURN_URL: returnUrl } = vars;
  if (clientId && (!clientSecret || !returnUrl)) throw new Error('GOOGLE_CALENDAR_CLIENT_ID needs GOOGLE_CALENDAR_CLIENT_SECRET and GOOGLE_CALENDAR_RETURN_URL.');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    readTableName: vars.READ_TABLE_NAME ?? tableName?.replace(/-write$/, '-read'),
    calendarKeyId: vars.CALENDAR_KMS_KEY_ID,
    syncQueueUrl: vars.CALENDAR_SYNC_QUEUE_URL,
    reminderKeyId: vars.REMINDER_KMS_KEY_ID,
    reminderQueueUrl: vars.REMINDER_QUEUE_URL,
    google: clientId && clientSecret && returnUrl ? { clientId, clientSecret, returnUrl } : undefined,
  };
};
