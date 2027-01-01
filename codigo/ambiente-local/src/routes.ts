// Path map of the local edge, the same as the real edge (ADR-0003): one origin, routing by path.
import { apiMode, loadHybridDev, loginMode, OIDC_ISSUER_ID, port, type HybridDevConfig, type ServiceDefinition } from './settings.ts';

export type Route =
  | { readonly kind: 'proxy'; readonly target: string; readonly path: string; readonly api: boolean }
  | { readonly kind: 'config'; readonly app: LocalApp }
  | { readonly kind: 'not-found'; readonly reason: string };

export type LocalApp = 'web-app' | 'web-admin-app' | 'landing-page';

const local = (targetPort: number) => `http://127.0.0.1:${targetPort}`;

const API_PATH = /^\/api\/([a-z][a-z0-9]*)\/v1\/(commands|queries)\/[^/?#]+/;

/** The local issuer answers the Cognito managed-login paths the web clients already call. */
const OIDC_PATHS: Readonly<Record<string, string>> = {
  '/oauth2/authorize': 'authorize',
  '/oauth2/token': 'token',
  '/oauth2/userInfo': 'userinfo',
  '/oauth2/revoke': 'revoke',
  '/logout': 'endsession',
};

export interface RouteInput {
  /** `admin` for admin.localhost (or the admin port), `main` otherwise. */
  readonly site: 'main' | 'admin';
  /** Path and query, as received. */
  readonly url: string;
  readonly method?: string | undefined;
}

export const resolveRoute = (
  input: RouteInput,
  services: readonly ServiceDefinition[],
  env: NodeJS.ProcessEnv = process.env,
): Route => {
  const { pathname, search } = new URL(input.url, 'http://local');

  const oidc = OIDC_PATHS[pathname];
  if (oidc) return { kind: 'proxy', target: local(port('oidc', env)), path: `/${OIDC_ISSUER_ID}/${oidc}${search}`, api: false };

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    const match = API_PATH.exec(pathname);
    const service = match && services.find((candidate) => candidate.slug === match[1]);
    if (!match || !service) return { kind: 'not-found', reason: 'unknown-api-route' };
    const offset = port('gateway', env) - 4000;
    // A query by POST is answered by the command side (ADR-0092).
    const target = match[2] === 'commands' || input.method === 'POST' ? service.commandPort : service.queryPort;
    return { kind: 'proxy', target: local(target + offset), path: input.url, api: true };
  }

  if (input.site === 'admin') {
    if (pathname === '/config.json') return { kind: 'config', app: 'web-admin-app' };
    return { kind: 'proxy', target: local(port('webAdminApp', env)), path: input.url, api: false };
  }

  if (pathname === '/agent' || pathname.startsWith('/agent/')) {
    // AgentCore contract: `/ping` and `/invocations` at the root of the agent process (ADR-0007).
    const rest = pathname.slice('/agent'.length) || '/';
    return { kind: 'proxy', target: local(port('agent', env)), path: `${rest}${search}`, api: true };
  }

  if (pathname === '/app/config.json') return { kind: 'config', app: 'web-app' };
  if (pathname === '/app' || pathname.startsWith('/app/')) {
    return { kind: 'proxy', target: local(port('webAppShell', env)), path: input.url, api: false };
  }

  if (pathname === '/config.json') return { kind: 'config', app: 'landing-page' };
  return { kind: 'proxy', target: local(port('landingPage', env)), path: input.url, api: false };
};

/**
 * `config.json` of each app. Full profile: same-origin API, login at the local issuer through the gateway.
 * Hybrid-dev: the web-app logs in at the dev Cognito pool with Google (the backoffice keeps the local issuer), and
 * with `--api dev` it calls the dev API instead of the local services.
 */
export const localRuntimeConfig = (
  app: LocalApp,
  env: NodeJS.ProcessEnv = process.env,
  hybrid: () => HybridDevConfig = loadHybridDev,
): Record<string, unknown> => {
  const origin = app === 'web-admin-app' ? `http://localhost:${port('gatewayAdmin', env)}` : `http://localhost:${port('gateway', env)}`;
  const base: Record<string, unknown> & { apiBaseUrl: string } = {
    environment: 'local',
    apiBaseUrl: '',
    agentBaseUrl: '',
    flags: {},
    telemetry: { sink: 'console', sampleRate: 1 },
  };
  if (app === 'landing-page') {
    // With --api dev there are no local services: the invite page (public QRY-GetInvitePreview) must reach the dev API too.
    const devApi = loginMode(env) === 'cognito-dev' && apiMode(env) === 'dev' ? hybrid().devApiBaseUrl : base.apiBaseUrl;
    return { ...base, apiBaseUrl: devApi, auth: { mode: 'dev' }, remotes: {} };
  }
  const cognito = app === 'web-app' && loginMode(env) === 'cognito-dev' ? hybrid() : undefined;
  if (cognito && apiMode(env) === 'dev') base.apiBaseUrl = cognito.devApiBaseUrl;
  const auth = {
    mode: 'cognito',
    domain: cognito ? cognito.cognito.domain : origin,
    clientId: cognito ? cognito.cognito.clients['web-app'] : `mfp-local-${app}`,
    ...(cognito ? { identityProvider: 'Google' } : {}),
    redirectPath: app === 'web-app' ? '/app/auth/callback' : '/auth/callback',
    logoutPath: app === 'web-app' ? '/app/' : '/',
    scopes: ['openid', 'email', 'profile'],
  };
  if (app === 'web-admin-app') return { ...base, auth, remotes: {} };
  const remoteIds = ['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding', 'tasks', 'calendar'];
  const offset = port('gateway', env) - 4000;
  const remotes = Object.fromEntries(
    remoteIds.map((id, index) => [id, `http://localhost:${3101 + index + offset}/app/remotes/${id}/mf-manifest.json`]),
  );
  return { ...base, auth, remotes };
};
