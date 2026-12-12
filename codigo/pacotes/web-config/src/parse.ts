import type { AuthConfig, FlagValue, RuntimeConfig, TelemetryConfig } from './runtime-config.ts';

export class ConfigError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`config.json inválido: ${issues.join('; ')}`);
    this.name = 'ConfigError';
    this.issues = issues;
  }
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isLocalHost = (url: URL) => ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);

/** `''`, caminho absoluto (`/x`) ou URL http(s). Em prod, só `''`, caminho ou https. */
function checkBaseUrl(value: unknown, field: string, prod: boolean, issues: string[]): string {
  if (typeof value !== 'string') {
    issues.push(`${field} deve ser string`);
    return '';
  }
  if (value === '' || value.startsWith('/')) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && !prod && isLocalHost(url))) {
      issues.push(`${field} deve usar https (http só em localhost fora de prod)`);
    }
  } catch {
    issues.push(`${field} não é URL válida`);
  }
  return value;
}

/** Valida e normaliza o objeto lido do config.json. Lança `ConfigError` com todos os problemas. */
export function parseRuntimeConfig(input: unknown): RuntimeConfig {
  const issues: string[] = [];
  if (!isObj(input)) throw new ConfigError(['raiz deve ser objeto']);

  const environment = input['environment'];
  if (typeof environment !== 'string' || !/^[a-z][a-z0-9-]*$/.test(environment)) issues.push('environment inválido');
  const env = typeof environment === 'string' ? environment : '';
  const prod = env === 'prod';

  const apiBaseUrl = checkBaseUrl(input['apiBaseUrl'] ?? '', 'apiBaseUrl', prod, issues);
  const agentBaseUrl = checkBaseUrl(input['agentBaseUrl'] ?? '', 'agentBaseUrl', prod, issues);

  const auth = parseAuth(input['auth'], prod, issues);

  const remotes: Record<string, string> = {};
  const rawRemotes = input['remotes'] ?? {};
  if (!isObj(rawRemotes)) issues.push('remotes deve ser objeto');
  else
    for (const [id, url] of Object.entries(rawRemotes)) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) issues.push(`remotes: id "${id}" inválido`);
      if (typeof url !== 'string' || !/\.(json|js)(\?.*)?$/.test(url)) {
        issues.push(`remotes.${id} deve apontar para mf-manifest.json (ou remoteEntry.js)`);
        continue;
      }
      checkBaseUrl(url, `remotes.${id}`, prod, issues);
      remotes[id] = url;
    }

  const flags: Record<string, FlagValue> = {};
  const rawFlags = input['flags'] ?? {};
  if (!isObj(rawFlags)) issues.push('flags deve ser objeto');
  else
    for (const [key, value] of Object.entries(rawFlags)) {
      if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') flags[key] = value;
      else issues.push(`flags.${key} deve ser boolean, number ou string`);
    }

  const telemetry = parseTelemetry(input['telemetry'], issues);

  if (issues.length > 0) throw new ConfigError(issues);
  return { environment: env, apiBaseUrl, agentBaseUrl, auth, remotes, flags, telemetry };
}

function parseAuth(raw: unknown, prod: boolean, issues: string[]): AuthConfig {
  if (!isObj(raw)) {
    issues.push('auth deve ser objeto');
    return { mode: 'dev' };
  }
  if (raw['mode'] === 'dev') {
    if (prod) issues.push('auth.mode "dev" é proibido em prod');
    return { mode: 'dev' };
  }
  if (raw['mode'] !== 'cognito') {
    issues.push('auth.mode deve ser "cognito" ou "dev"');
    return { mode: 'dev' };
  }
  const str = (key: string) => {
    const v = raw[key];
    if (typeof v !== 'string' || v === '') issues.push(`auth.${key} obrigatório`);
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
    if (!local) issues.push('auth.domain deve usar https (http só em localhost fora de prod)');
  }
  const scopes = raw['scopes'];
  if (!Array.isArray(scopes) || !scopes.every((s) => typeof s === 'string')) issues.push('auth.scopes deve ser lista de strings');
  const identityProvider = raw['identityProvider'];
  return {
    mode: 'cognito',
    domain,
    clientId: str('clientId'),
    redirectPath: str('redirectPath'),
    logoutPath: str('logoutPath'),
    scopes: Array.isArray(scopes) ? (scopes as string[]) : [],
    ...(typeof identityProvider === 'string' ? { identityProvider } : {}),
  };
}

function parseTelemetry(raw: unknown, issues: string[]): TelemetryConfig {
  if (raw === undefined) return { sink: 'none', sampleRate: 0 };
  if (!isObj(raw)) {
    issues.push('telemetry deve ser objeto');
    return { sink: 'none', sampleRate: 0 };
  }
  const sink = raw['sink'];
  if (sink !== 'none' && sink !== 'console' && sink !== 'rum') issues.push('telemetry.sink deve ser none|console|rum');
  const sampleRate = raw['sampleRate'] ?? 1;
  if (typeof sampleRate !== 'number' || sampleRate < 0 || sampleRate > 1) issues.push('telemetry.sampleRate deve estar entre 0 e 1');
  const rum = raw['rum'];
  if (sink === 'rum' && (!isObj(rum) || typeof rum['applicationId'] !== 'string' || typeof rum['region'] !== 'string')) {
    issues.push('telemetry.rum.applicationId e region são obrigatórios com sink "rum"');
  }
  return {
    sink: sink === 'console' || sink === 'rum' ? sink : 'none',
    sampleRate: typeof sampleRate === 'number' ? sampleRate : 1,
    ...(isObj(rum) ? { rum: rum as unknown as NonNullable<TelemetryConfig['rum']> } : {}),
  };
}
