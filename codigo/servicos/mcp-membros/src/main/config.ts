export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  /** Public address of this server, and the audience of the tokens it takes. */
  readonly resourceUrl: string;
  /** Origin of `/api`: the only host that receives the derived token. */
  readonly apiBaseUrl: string;
  /** Families' pool of the environment. */
  readonly userPoolId: string;
  /** Accepted AI clients: address of the document of each one, and its name. */
  readonly clients: Readonly<Record<string, string>>;
  /** App client of the E2E, which only takes test accounts (RF-IA-MCP-009). Never in prod. */
  readonly testClientId: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

export const isLocal = (env: string): boolean => env === 'local' || env === 'test';

const LOCAL_DEFAULTS = {
  RESOURCE_URL: 'http://localhost:4030/mcp',
  API_BASE_URL: 'http://127.0.0.1:4000',
  USER_POOL_ID: 'us-east-1_local',
  MCP_CLIENTS: '{"https://claude.ai/oauth/mcp-oauth-client-metadata":"Claude"}',
} as const;

const clientsFrom = (text: string): Readonly<Record<string, string>> => {
  const clients = JSON.parse(text) as Record<string, unknown>;
  const entries = Object.entries(clients);
  if (entries.length === 0 || entries.some(([id, name]) => !id || typeof name !== 'string' || !name)) throw new Error('MCP_CLIENTS needs the name of each accepted client.');
  return clients as Record<string, string>;
};

/** Reads the environment configuration (Lambda variables set in IaC) and refuses dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const read = (name: keyof typeof LOCAL_DEFAULTS): string => {
    const value = vars[name] || (isLocal(env) ? LOCAL_DEFAULTS[name] : undefined);
    if (!value) throw new Error(`${name} is required outside local/test.`);
    if (name.endsWith('_URL') && !isLocal(env) && new URL(value).protocol !== 'https:') throw new Error(`${name} must be https outside local/test.`);
    return value;
  };
  const testClientId = vars.TEST_CLIENT_ID;
  if (testClientId && env === 'prod') throw new Error('prod never has the test client of the MCP (RF-IA-MCP-009).');
  return {
    env,
    resourceUrl: read('RESOURCE_URL'),
    apiBaseUrl: read('API_BASE_URL'),
    userPoolId: read('USER_POOL_ID'),
    clients: { ...clientsFrom(read('MCP_CLIENTS')), ...(testClientId ? { [testClientId]: 'E2E' } : {}) },
    testClientId,
    port: Number(vars.PORT ?? 4030),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
