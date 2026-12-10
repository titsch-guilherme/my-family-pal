// Orchestrator of the local environment (ADR-0035 §3):
//   pnpm local:up [--profile full|memory|hybrid-dev] [--api local|dev] [--only a,b] | local:down | local:status | local:logs [name]
//   pnpm local:seed | local:reset
import { spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { bootstrap } from './bootstrap.ts';
import { needsDocker, processesFor, selectProcesses, type ProcessSpec, type Profile, type ProfileOptions } from './processes.ts';
import { CODE_ROOT, LOCAL_ROOT, loadServices, port, portOffset, STATE_DIR, type ApiMode } from './settings.ts';

const STATE_FILE = path.join(STATE_DIR, 'state.json');
const LOG_DIR = path.join(STATE_DIR, 'logs');

interface RunningProcess {
  readonly name: string;
  readonly pid: number;
  readonly health: string | undefined;
}
interface State {
  readonly profile: Profile;
  readonly api?: ApiMode;
  readonly docker: boolean;
  readonly processes: RunningProcess[];
}

const readState = (): State | undefined =>
  existsSync(STATE_FILE) ? (JSON.parse(readFileSync(STATE_FILE, 'utf8')) as State) : undefined;

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const dockerBinary = (): string => {
  const probe = spawnSync('docker', ['--version'], { stdio: 'ignore' });
  if (probe.status === 0) return 'docker';
  const desktop = path.join(homedir(), '.docker/bin/docker');
  if (existsSync(desktop)) return desktop;
  throw new Error('Docker not found: install Docker Desktop (needed by the full profile) or use --profile memory');
};

const composeEnv = (): NodeJS.ProcessEnv => ({
  ...process.env,
  PATH: `${process.env.PATH ?? ''}:${path.join(homedir(), '.docker/bin')}`,
  MFP_LOCAL_PROJECT: `mfp-local-${port('gateway') - 4000}`,
  MFP_DYNAMODB_PORT: String(port('dynamodb')),
  MFP_SQS_PORT: String(port('sqs')),
  MFP_SQS_UI_PORT: String(port('sqsUi')),
  MFP_OIDC_PORT: String(port('oidc')),
});

const compose = (...args: string[]) => {
  const result = spawnSync(dockerBinary(), ['compose', '-f', path.join(LOCAL_ROOT, 'compose.yaml'), ...args], {
    stdio: 'inherit',
    env: composeEnv(),
  });
  if (result.status !== 0) throw new Error(`docker compose ${args.join(' ')} failed`);
};

const checkPrerequisites = (profile: Profile, options: ProfileOptions) => {
  const expected = readFileSync(path.join(CODE_ROOT, '.nvmrc'), 'utf8').trim();
  if (process.versions.node !== expected) throw new Error(`Node ${expected} required (running ${process.versions.node}); see codigo/.nvmrc`);
  if (!existsSync(path.join(CODE_ROOT, 'node_modules'))) throw new Error('run pnpm install in codigo/ first');
  if (needsDocker(profile, options)) dockerBinary();
  // The dev Cognito clients and the dev API CORS only know http://localhost:4000 (codigo/infra/envs/dev.ts).
  if (profile === 'hybrid-dev' && portOffset() !== 0) throw new Error('hybrid-dev needs the default ports (no MFP_LOCAL_PORT_OFFSET)');
};

const waitHealthy = async (processes: readonly RunningProcess[], timeoutMs = 120_000) => {
  const deadline = Date.now() + timeoutMs;
  const pending = new Set(processes.filter((p) => p.health));
  while (pending.size > 0 && Date.now() < deadline) {
    for (const running of [...pending]) {
      if (!alive(running.pid)) throw new Error(`${running.name} exited; see ${path.join(LOG_DIR, `${running.name}.log`)}`);
      try {
        const response = await fetch(running.health as string);
        if (response.ok) {
          pending.delete(running);
          console.log(`  ✓ ${running.name}`);
        }
      } catch {
        // not listening yet
      }
    }
    if (pending.size > 0) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (pending.size > 0) throw new Error(`not healthy in time: ${[...pending].map((p) => p.name).join(', ')}`);
};

const start = (spec: ProcessSpec): RunningProcess => {
  mkdirSync(LOG_DIR, { recursive: true });
  const log = openSync(path.join(LOG_DIR, `${spec.name}.log`), 'a');
  const child = spawn(spec.command, [...spec.args], {
    cwd: spec.cwd,
    env: { ...process.env, ...spec.env },
    detached: true,
    stdio: ['ignore', log, log],
  });
  closeSync(log);
  child.unref();
  if (!child.pid) throw new Error(`could not start ${spec.name}`);
  return { name: spec.name, pid: child.pid, health: spec.health };
};

const stopAll = (state: State | undefined) => {
  for (const running of state?.processes ?? []) {
    if (!alive(running.pid)) continue;
    try {
      process.kill(-running.pid, 'SIGTERM'); // the whole group (watchers spawn children)
    } catch {
      process.kill(running.pid, 'SIGTERM');
    }
  }
};

const urls = (profile: Profile = 'full', options: ProfileOptions = {}) => [
  `landing         http://localhost:${port('gateway')}/`,
  `web-app         http://localhost:${port('gateway')}/app/${profile === 'hybrid-dev' ? '  — real Google login (dev Cognito, e-mail in the dev allowlist)' : ''}`,
  ...(options.api === 'dev' ? ['api             dev API (config/hybrid-dev.json)'] : []),
  `web-admin-app   http://localhost:${port('gatewayAdmin')}/  (or http://admin.localhost:${port('gateway')}/)`,
  `api             http://localhost:${port('gateway')}/api/<slug>/v1/...`,
  `login (OIDC)    http://localhost:${port('oidc')}/  — type a persona id (config/personas.json) as username`,
  `SQS console     http://localhost:${port('sqsUi')}/`,
];

const up = async (profile: Profile, only: string[] | undefined, options: ProfileOptions = {}) => {
  checkPrerequisites(profile, options);
  if (readState()?.processes.some((p) => alive(p.pid))) throw new Error('already running: pnpm local:down first');
  const services = loadServices();
  const specs = selectProcesses(processesFor(profile, services, process.env, options), only);
  const docker = needsDocker(profile, options);
  if (docker) {
    console.log('emulators (docker compose)…');
    compose('up', '-d', '--wait');
    const created = await bootstrap(services);
    if (created.length > 0) console.log(`tables created: ${created.join(', ')}`);
  }
  console.log(`starting ${specs.length} process(es)…`);
  const processes = specs.map(start);
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify({ profile, ...(options.api ? { api: options.api } : {}), docker, processes } satisfies State, null, 2));
  try {
    await waitHealthy(processes);
  } catch (error) {
    console.error(`✗ ${(error as Error).message}`);
    console.error('  processes stay up for inspection: pnpm local:logs <name>, then pnpm local:down');
    process.exitCode = 1;
    return;
  }
  console.log(`\nready (${profile}${options.api === 'dev' ? ', api dev' : ''}):\n  ${urls(profile, options).join('\n  ')}`);
};

const down = () => {
  const state = readState();
  stopAll(state);
  if (state?.docker) compose('stop');
  rmSync(STATE_FILE, { force: true });
  console.log('stopped (data kept; pnpm local:reset clears it)');
};

const status = async () => {
  const state = readState();
  if (!state) return console.log('not running');
  console.log(`profile: ${state.profile}${state.api === 'dev' ? ' (api dev)' : ''}`);
  for (const running of state.processes) {
    let health = running.health ? 'down' : 'n/a';
    if (running.health) {
      try {
        health = (await fetch(running.health)).ok ? 'healthy' : 'unhealthy';
      } catch {
        // stays down
      }
    }
    console.log(`  ${alive(running.pid) ? '●' : '○'} ${running.name.padEnd(36)} pid ${running.pid}  ${health}`);
  }
  console.log(`\n  ${urls(state.profile, { api: state.api ?? 'local' }).join('\n  ')}`);
};

const logs = (name: string | undefined) => {
  const files = name ? [path.join(LOG_DIR, `${name}.log`)] : (readState()?.processes ?? []).map((p) => path.join(LOG_DIR, `${p.name}.log`));
  const existing = files.filter((file) => existsSync(file));
  if (existing.length === 0) throw new Error(name ? `no log for ${name}` : 'no logs');
  spawnSync('tail', ['-n', '50', '-F', ...existing], { stdio: 'inherit' });
};

const seed = async () => {
  const { runSeed } = await import('../seed/index.ts');
  await runSeed();
};

const main = async () => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { profile: { type: 'string', default: 'full' }, only: { type: 'string' }, api: { type: 'string', default: 'local' } },
  });
  const [command, arg] = positionals;
  const profiles: readonly Profile[] = ['full', 'memory', 'hybrid-dev'];
  const profile = profiles.find((candidate) => candidate === values.profile);
  if (!profile) throw new Error('--profile must be full, memory or hybrid-dev');
  if (values.api !== 'local' && values.api !== 'dev') throw new Error('--api must be local or dev');
  if (values.api === 'dev' && profile !== 'hybrid-dev') throw new Error('--api dev needs --profile hybrid-dev');
  const options: ProfileOptions = { api: values.api };
  const only = values.only?.split(',').map((name) => name.trim()).filter(Boolean);
  switch (command) {
    case 'up':
      return up(profile, only, options);
    case 'down':
      return down();
    case 'status':
      return status();
    case 'logs':
      return logs(arg);
    case 'seed':
      if (readState()?.api === 'dev') throw new Error('nothing to seed: the web-app is using the dev API (--api dev)');
      return seed();
    case 'reset': {
      const state = readState();
      down();
      if (state?.docker ?? true) compose('down', '--volumes');
      await up(state?.profile ?? 'full', undefined, { api: state?.api ?? 'local' });
      if (!process.exitCode && state?.api !== 'dev') await seed();
      return;
    }
    default:
      throw new Error('usage: node src/cli.ts up|down|status|logs|seed|reset [--profile full|memory|hybrid-dev] [--api local|dev] [--only a,b]');
  }
};

main().catch((error: unknown) => {
  console.error(`✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
