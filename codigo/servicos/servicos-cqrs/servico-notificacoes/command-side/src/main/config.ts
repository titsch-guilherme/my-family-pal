export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-notificacoes-write` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Queue of the reminders to send: the intake, the scheduler and the delivery itself write to it. */
  readonly deliveryQueueUrl: string | undefined;
  /** Only the intake has it: where and as whom the schedules are made. */
  readonly scheduler: { readonly group: string; readonly queueArn: string; readonly roleArn: string } | undefined;
  /** Key of the titles, which only the delivery opens (RNF-PRIV-019). */
  readonly reminderKeyId: string | undefined;
  /** Firebase project and the configuration of the federation, which has no secret. Without them nothing is sent. */
  readonly fcm: { readonly projectId: string; readonly credentials: string } | undefined;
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
  const { SCHEDULE_GROUP: group, DELIVERY_QUEUE_ARN: queueArn, SCHEDULE_ROLE_ARN: roleArn, FCM_PROJECT_ID: projectId, FCM_CREDENTIALS: credentials } = vars;
  if (Boolean(projectId) !== Boolean(credentials)) throw new Error('FCM_PROJECT_ID and FCM_CREDENTIALS go together.');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    deliveryQueueUrl: vars.DELIVERY_QUEUE_URL,
    scheduler: group && queueArn && roleArn ? { group, queueArn, roleArn } : undefined,
    reminderKeyId: vars.REMINDER_KMS_KEY_ID,
    fcm: projectId && credentials ? { projectId, credentials } : undefined,
  };
};
