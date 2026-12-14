import type { AuthConfig, FlagValue, RuntimeConfig, TelemetryConfig } from './runtime-config.ts';

export class ConfigError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`invalid config.json: ${issues.join('; ')}`);
    this.name = 'ConfigError';
    this.issues = issues;
  }
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isLocalHost = (url: URL) => ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);

/** `''`, absolute path (`/x`) or http(s) URL. In prod, only `''`, a path or https. */
function checkBaseUrl(value: unknown, field: string, prod: boolean, issues: string[]): string {
  if (typeof value !== 'string') {
    issues.push(`${field} must be a string`);
    return '';
  }
  if (value === '' || value.startsWith('/')) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && !prod && isLocalHost(url))) {
      issues.push(`${field} must use https (http only on localhost outside prod)`);
    }
  } catch {
    issues.push(`${field} is not a valid URL`);
  }
  return value;
}

/** Validates and normalizes the object read from config.json. Throws `ConfigError` with all the problems. */
export function parseRuntimeConfig(input: unknown): RuntimeConfig {
  const issues: string[] = [];
  if (!isObj(input)) throw new ConfigError(['root must be an object']);

  const environment = input['environment'];
  if (typeof environment !== 'string' || !/^[a-z][a-z0-9-]*$/.test(environment)) issues.push('invalid environment');
  const env = typeof environment === 'string' ? environment : '';
  const prod = env === 'prod';
  // AWS environments (ADR-0067): no simulated session and no `dev.*` switch, even if a config.json carries one.
  const deployed = prod || env === 'dev';

  const apiBaseUrl = checkBaseUrl(input['apiBaseUrl'] ?? '', 'apiBaseUrl', prod, issues);
  const agentBaseUrl = checkBaseUrl(input['agentBaseUrl'] ?? '', 'agentBaseUrl', prod, issues);

  const auth = parseAuth(input['auth'], prod, deployed, env, issues);

  const remotes: Record<string, string> = {};
  const rawRemotes = input['remotes'] ?? {};
  if (!isObj(rawRemotes)) issues.push('remotes must be an object');
  else
    for (const [id, url] of Object.entries(rawRemotes)) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) issues.push(`remotes: invalid id "${id}"`);
      if (typeof url !== 'string' || !/\.(json|js)(\?.*)?$/.test(url)) {
        issues.push(`remotes.${id} must point to mf-manifest.json (or remoteEntry.js)`);
        continue;
      }
      checkBaseUrl(url, `remotes.${id}`, prod, issues);
      remotes[id] = url;
    }

  const flags: Record<string, FlagValue> = {};
  const rawFlags = input['flags'] ?? {};
  if (!isObj(rawFlags)) issues.push('flags must be an object');
  else
    for (const [key, value] of Object.entries(rawFlags)) {
      if (deployed && key.startsWith('dev.')) issues.push(`flags.${key}: dev.* flags are local-only (forbidden in ${env})`);
      else if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') flags[key] = value;
      else issues.push(`flags.${key} must be boolean, number or string`);
    }

  const telemetry = parseTelemetry(input['telemetry'], issues);

  if (issues.length > 0) throw new ConfigError(issues);
  return { environment: env, apiBaseUrl, agentBaseUrl, auth, remotes, flags, telemetry };
}

function parseAuth(raw: unknown, prod: boolean, deployed: boolean, env: string, issues: string[]): AuthConfig {
  if (!isObj(raw)) {
    issues.push('auth must be an object');
    return { mode: 'dev' };
  }
  if (raw['mode'] === 'dev') {
    if (deployed) issues.push(`auth.mode "dev" is forbidden in ${env}`);
    return { mode: 'dev' };
  }
  if (raw['mode'] !== 'cognito') {
    issues.push('auth.mode must be "cognito" or "dev"');
    return { mode: 'dev' };
  }
  const str = (key: string) => {
    const v = raw[key];
    if (typeof v !== 'string' || v === '') issues.push(`auth.${key} is required`);
    return typeof v === 'string' ? v : '';
  };
  const domain = str('domain');
  // http only for the local OIDC issuer behind the local gateway (ADR-0035), never in prod.
  if (domain && !domain.startsWith('https://')) {
    let local = false;
    try {
      const url = new URL(domain);
      local = !prod && url.protocol === 'http:' && isLocalHost(url);
    } catch {
      // invalid URL: reported below
    }
    if (!local) issues.push('auth.domain must use https (http only on localhost outside prod)');
  }
  const scopes = raw['scopes'];
  if (!Array.isArray(scopes) || !scopes.every((s) => typeof s === 'string')) issues.push('auth.scopes must be a list of strings');
  const identityProvider = raw['identityProvider'];
  const tokenHandlerPath = raw['tokenHandlerPath'];
  if (tokenHandlerPath !== undefined && (typeof tokenHandlerPath !== 'string' || !tokenHandlerPath.startsWith('/'))) {
    issues.push('auth.tokenHandlerPath must be a path starting with /');
  }
  return {
    mode: 'cognito',
    domain,
    clientId: str('clientId'),
    redirectPath: str('redirectPath'),
    logoutPath: str('logoutPath'),
    scopes: Array.isArray(scopes) ? (scopes as string[]) : [],
    ...(typeof identityProvider === 'string' ? { identityProvider } : {}),
    ...(typeof tokenHandlerPath === 'string' && tokenHandlerPath.startsWith('/') ? { tokenHandlerPath } : {}),
  };
}

function parseTelemetry(raw: unknown, issues: string[]): TelemetryConfig {
  if (raw === undefined) return { sink: 'none', sampleRate: 0 };
  if (!isObj(raw)) {
    issues.push('telemetry must be an object');
    return { sink: 'none', sampleRate: 0 };
  }
  const sink = raw['sink'];
  if (sink !== 'none' && sink !== 'console' && sink !== 'rum') issues.push('telemetry.sink must be none|console|rum');
  const sampleRate = raw['sampleRate'] ?? 1;
  if (typeof sampleRate !== 'number' || sampleRate < 0 || sampleRate > 1) issues.push('telemetry.sampleRate must be between 0 and 1');
  const rum = raw['rum'];
  if (sink === 'rum' && (!isObj(rum) || typeof rum['applicationId'] !== 'string' || typeof rum['region'] !== 'string')) {
    issues.push('telemetry.rum.applicationId and region are required with sink "rum"');
  }
  return {
    sink: sink === 'console' || sink === 'rum' ? sink : 'none',
    sampleRate: typeof sampleRate === 'number' ? sampleRate : 1,
    ...(isObj(rum) ? { rum: rum as unknown as NonNullable<TelemetryConfig['rum']> } : {}),
  };
}
