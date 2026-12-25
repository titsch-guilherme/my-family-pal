export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  /** Public address of this server, and the audience of the tokens it takes. */
  readonly resourceUrl: string;
  /** Origin of the management API: the only host that receives the operator's token. */
  readonly apiBaseUrl: string;
  /** Origin of the dashboard, where the operator approves an action with the passkey. */
  readonly dashboardUrl: string;
  /** Operators' pool of the environment (`mfp-<env>-backoffice`). */
  readonly userPoolId: string;
  /** App clients registered for MCP (`mcp-*`). */
  readonly clientIds: readonly string[];
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

export const isLocal = (env: string): boolean => env === 'local' || env === 'test';

const LOCAL_DEFAULTS = {
  RESOURCE_URL: 'http://localhost:4020/mcp',
  API_BASE_URL: 'http://127.0.0.1:4000',
  DASHBOARD_URL: 'http://localhost:3200',
  USER_POOL_ID: 'us-east-1_local',
  MCP_CLIENT_IDS: 'local-mcp',
} as const;

/** Reads the environment configuration (Lambda variables set in IaC) and refuses dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const read = (name: keyof typeof LOCAL_DEFAULTS): string => {
    const value = vars[name] || (isLocal(env) ? LOCAL_DEFAULTS[name] : undefined);
    if (!value) throw new Error(`${name} is required outside local/test.`);
    if (name.endsWith('_URL') && !isLocal(env) && new URL(value).protocol !== 'https:') throw new Error(`${name} must be https outside local/test.`);
    return value;
  };
  const clientIds = read('MCP_CLIENT_IDS').split(',').map((id) => id.trim()).filter(Boolean);
  if (clientIds.length === 0) throw new Error('MCP_CLIENT_IDS has no client.');
  return {
    env,
    resourceUrl: read('RESOURCE_URL'),
    apiBaseUrl: read('API_BASE_URL'),
    dashboardUrl: read('DASHBOARD_URL'),
    userPoolId: read('USER_POOL_ID'),
    clientIds,
    port: Number(vars.PORT ?? 4020),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
