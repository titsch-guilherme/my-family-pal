// Which processes each profile starts, with command, environment and health check (ADR-0035 §1-§2).
import path from 'node:path';
import { API_ENV, CODE_ROOT, LOCAL_ROOT, LOGIN_ENV, port, serviceEnv, servicePath, type ApiMode, type ServiceDefinition } from './settings.ts';

/**
 * - `memory`: only the processes asked for, in memory, no Docker.
 * - `full`: emulators, edge, event router, services, projectors and frontends; login at the local issuer.
 * - `hybrid-dev`: `full` with the real Google login of the dev Cognito pool in the web-app (personas still work for
 *   the seed and the backoffice). With `api: 'dev'` the web-app calls the dev API: no local services nor Docker.
 */
export type Profile = 'full' | 'memory' | 'hybrid-dev';

export interface ProfileOptions {
  readonly api?: ApiMode;
}

/** Docker (emulators and local issuer) is needed unless nothing local stores data. */
export const needsDocker = (profile: Profile, options: ProfileOptions = {}): boolean =>
  profile === 'full' || (profile === 'hybrid-dev' && options.api !== 'dev');

export interface ProcessSpec {
  /** Unique name, also the log file name. */
  readonly name: string;
  /** Component selectable with `--only` (a service groups its command, query and projector). */
  readonly component: string;
  readonly cwd: string;
  readonly command: string;
  readonly args: readonly string[];
  readonly env: Readonly<Record<string, string>>;
  /** URL answering 2xx when the process is ready; undefined = no check. */
  readonly health: string | undefined;
}

const WEB_APP_REMOTES = ['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant'];

const node = (file: string) => ({ command: process.execPath, args: [path.join(LOCAL_ROOT, 'src', file)] });

export const componentNames = (services: readonly ServiceDefinition[]): string[] => [
  'gateway',
  'event-router',
  ...services.map((service) => service.name),
  'api-agente',
  'landing-page',
  'web-admin-app',
  'web-app',
];

export const processesFor = (
  profile: Profile,
  services: readonly ServiceDefinition[],
  env: NodeJS.ProcessEnv = process.env,
  options: ProfileOptions = {},
): ProcessSpec[] => {
  const hybrid = profile === 'hybrid-dev';
  const remoteApi = hybrid && options.api === 'dev';
  const full = profile === 'full' || hybrid;
  const specs: ProcessSpec[] = [];
  const edgeEnv: Record<string, string> = hybrid ? { [LOGIN_ENV]: 'cognito-dev', [API_ENV]: remoteApi ? 'dev' : 'local' } : {};

  if (full) {
    specs.push({ name: 'gateway', component: 'gateway', cwd: LOCAL_ROOT, ...node('gateway.ts'), env: edgeEnv, health: `http://127.0.0.1:${port('gateway', env)}/config.json` });
    if (!remoteApi) specs.push({ name: 'event-router', component: 'event-router', cwd: LOCAL_ROOT, ...node('event-router.ts'), env: {}, health: undefined });
  }

  for (const service of remoteApi ? [] : services) {
    for (const side of ['command', 'query'] as const) {
      const vars = serviceEnv(service, side, env);
      const memoryVars: Record<string, string> = { SERVICE_ENV: 'local', STORE: 'memory', PORT: vars.PORT ?? '' };
      specs.push({
        name: `${service.name}-${side}`,
        component: service.name,
        cwd: servicePath(service.name, side),
        command: process.execPath,
        args: ['--watch', 'src/main/server.ts'],
        env: full ? vars : memoryVars,
        health: `http://127.0.0.1:${vars.PORT}/health`,
      });
    }
    if (full && service.subscriptions.some((subscription) => subscription.consumer === service.name)) {
      specs.push({
        name: `${service.name}-projector`,
        component: service.name,
        cwd: LOCAL_ROOT,
        command: process.execPath,
        args: [path.join(LOCAL_ROOT, 'src/projector-runner.ts'), service.name],
        env: serviceEnv(service, 'query', env),
        health: undefined,
      });
    }
  }

  // The assistant calls the services through the edge with the user's token, as in AWS. Its store is in memory until the
  // table exists in the IaC. With `--api dev` it would only be an extra process nobody calls.
  if (!remoteApi) {
    specs.push({
      name: 'api-agente',
      component: 'api-agente',
      cwd: path.join(CODE_ROOT, 'servicos/api-agente'),
      command: process.execPath,
      args: ['--watch', 'src/main/server.ts'],
      env: { SERVICE_ENV: 'local', STORE: 'memory', PORT: String(port('agent', env)), API_BASE_URL: `http://127.0.0.1:${port('gateway', env)}` },
      health: `http://127.0.0.1:${port('agent', env)}/ping`,
    });
  }

  const vite = (dir: string, targetPort: number, name: string): ProcessSpec => ({
    name,
    component: name,
    cwd: path.join(CODE_ROOT, 'apps', dir),
    command: path.join(CODE_ROOT, 'apps', dir, 'node_modules/.bin/vite'),
    args: ['--port', String(targetPort), '--strictPort', '--host', '127.0.0.1'],
    env: {},
    health: `http://127.0.0.1:${targetPort}/`,
  });
  specs.push(vite('landing-page', port('landingPage', env), 'landing-page'));
  // The backoffice logs in at the local issuer only: not started when nothing local runs.
  if (!remoteApi) specs.push(vite('web-admin-app', port('webAdminApp', env), 'web-admin-app'));

  const webpack = (dir: string, name: string, health: string): ProcessSpec => ({
    name,
    component: 'web-app',
    cwd: path.join(CODE_ROOT, 'apps/web-app', dir),
    command: path.join(CODE_ROOT, 'apps/web-app', dir, 'node_modules/.bin/webpack'),
    args: ['serve', '--mode', 'development'],
    env: {},
    health,
  });
  // The web-app ports are fixed in its webpack tooling (shell 3000, remotes 3101-3109): no offset.
  specs.push(webpack('shell', 'web-app-shell', 'http://127.0.0.1:3000/app/'));
  WEB_APP_REMOTES.forEach((id, index) => {
    specs.push(webpack(`modules/${id}`, `web-app-${id}`, `http://127.0.0.1:${3101 + index}/app/remotes/${id}/mf-manifest.json`));
  });

  return specs;
};

export const selectProcesses = (specs: readonly ProcessSpec[], only: readonly string[] | undefined): ProcessSpec[] => {
  if (!only || only.length === 0) return [...specs];
  const known = new Set(specs.map((spec) => spec.component));
  const unknown = only.filter((name) => !known.has(name));
  if (unknown.length > 0) throw new Error(`unknown component(s) in --only: ${unknown.join(', ')} (known: ${[...known].join(', ')})`);
  const wanted = new Set(only);
  // The edge and the event router always come with the full profile: without them nothing talks.
  return specs.filter((spec) => wanted.has(spec.component) || spec.component === 'gateway' || spec.component === 'event-router');
};
