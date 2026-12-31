import { generateKeyPairSync, sign } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { consumersFor, outboxEvent, toEventBridgeEnvelope } from '../src/event-router.ts';
import { actorFromClaims, createTokenVerifier } from '../src/gateway.ts';
import { createJwtVerifier, JwtError } from '../src/jwt.ts';
import { needsDocker, processesFor, selectProcesses } from '../src/processes.ts';
import { succeededMessages } from '../src/projector-runner.ts';
import { localRuntimeConfig, resolveRoute } from '../src/routes.ts';
import { loadServices, port, serviceEnv, type ServiceDefinition } from '../src/settings.ts';

const services: ServiceDefinition[] = [
  {
    name: 'servico-identidade-familia',
    slug: 'family',
    commandPort: 4110,
    queryPort: 4111,
    subscriptions: [{ eventTypePrefix: 'mfp.family.', consumer: 'servico-identidade-familia' }],
  },
];
const env = {};
const offsetEnv = { MFP_LOCAL_PORT_OFFSET: '100' };

describe('edge path map (ADR-0003)', () => {
  const main = (url: string) => resolveRoute({ site: 'main', url }, services, env);

  it('routes commands and queries of a service to its sides, keeping the path', () => {
    expect(main('/api/family/v1/commands/CreateFamily')).toEqual({
      kind: 'proxy',
      target: 'http://127.0.0.1:4110',
      path: '/api/family/v1/commands/CreateFamily',
      api: true,
    });
    expect(main('/api/family/v1/queries/GetFamily?x=1')).toMatchObject({ target: 'http://127.0.0.1:4111', api: true });
    // A query by POST runs on the command side (ADR-0092).
    expect(resolveRoute({ site: 'main', url: '/api/family/v1/queries/Preview', method: 'POST' }, services, env)).toMatchObject({ target: 'http://127.0.0.1:4110' });
  });

  it('answers 404 for unknown API routes instead of reaching a frontend', () => {
    expect(main('/api/unknown/v1/commands/X')).toEqual({ kind: 'not-found', reason: 'unknown-api-route' });
    expect(main('/api/family/v2/commands/X')).toEqual({ kind: 'not-found', reason: 'unknown-api-route' });
  });

  it('maps the Cognito managed-login paths to the local issuer', () => {
    expect(main('/oauth2/authorize?client_id=a')).toMatchObject({ target: 'http://127.0.0.1:4010', path: '/mfp-local/authorize?client_id=a' });
    expect(main('/oauth2/token')).toMatchObject({ path: '/mfp-local/token' });
    expect(main('/logout')).toMatchObject({ path: '/mfp-local/endsession' });
  });

  it('serves frontends by path and the local config.json of each app', () => {
    expect(main('/app/family')).toMatchObject({ target: 'http://127.0.0.1:3000', api: false });
    expect(main('/app/config.json')).toEqual({ kind: 'config', app: 'web-app' });
    expect(main('/config.json')).toEqual({ kind: 'config', app: 'landing-page' });
    expect(main('/pt-br/features/')).toMatchObject({ target: 'http://127.0.0.1:3300' });
    expect(main('/agent/invocations')).toMatchObject({ target: 'http://127.0.0.1:8080', path: '/invocations', api: true });
    expect(resolveRoute({ site: 'admin', url: '/families' }, services, env)).toMatchObject({ target: 'http://127.0.0.1:3200' });
    expect(resolveRoute({ site: 'admin', url: '/config.json' }, services, env)).toEqual({ kind: 'config', app: 'web-admin-app' });
  });

  it('shifts every port with MFP_LOCAL_PORT_OFFSET', () => {
    expect(resolveRoute({ site: 'main', url: '/api/family/v1/commands/X' }, services, offsetEnv)).toMatchObject({
      target: 'http://127.0.0.1:4210',
    });
    expect(port('dynamodb', offsetEnv)).toBe(8100);
    expect(serviceEnv(services[0] as ServiceDefinition, 'query', offsetEnv)).toMatchObject({
      PORT: '4211',
      TABLE_NAME: 'mfp-local-servico-identidade-familia-read',
      AWS_ENDPOINT_URL_DYNAMODB: 'http://localhost:8100',
      SERVICE_ENV: 'local',
      STORE: 'dynamodb',
    });
    expect(() => port('gateway', { MFP_LOCAL_PORT_OFFSET: 'x' })).toThrow(/MFP_LOCAL_PORT_OFFSET/);
  });

  it('builds a web-app config that logs in at the local issuer over the same origin', () => {
    const config = localRuntimeConfig('web-app', env) as { auth: Record<string, unknown>; apiBaseUrl: string; remotes: Record<string, string> };
    expect(config.apiBaseUrl).toBe('');
    expect(config.auth).toMatchObject({ mode: 'cognito', domain: 'http://localhost:4000', redirectPath: '/app/auth/callback' });
    expect(config.remotes.family).toBe('http://localhost:3102/app/remotes/family/mf-manifest.json');
    expect(localRuntimeConfig('web-admin-app', env)).toMatchObject({ auth: { domain: 'http://localhost:4001', redirectPath: '/auth/callback' } });
  });
});

describe('JWT verification against the issuer JWKS', () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1' };
  const token = (claims: Record<string, unknown>, kid = 'k1') => {
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid })).toString('base64url');
    const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
    const signature = sign('RSA-SHA256', Buffer.from(`${header}.${payload}`), privateKey).toString('base64url');
    return `${header}.${payload}.${signature}`;
  };
  const now = 1_800_000_000_000;
  const verify = createJwtVerifier(async () => [jwk], () => now);

  it('accepts a valid token and returns its claims', async () => {
    await expect(verify(token({ sub: 'admin-a1', exp: now / 1000 + 60 }))).resolves.toMatchObject({ sub: 'admin-a1' });
  });

  it('rejects tampered, expired, unknown-key and malformed tokens', async () => {
    const valid = token({ sub: 'admin-a1', exp: now / 1000 + 60 });
    const [h, , s] = valid.split('.');
    const forged = `${h}.${Buffer.from(JSON.stringify({ sub: 'admin-b' })).toString('base64url')}.${s}`;
    await expect(verify(forged)).rejects.toMatchObject({ code: 'bad-signature' });
    await expect(verify(token({ sub: 'x', exp: now / 1000 - 1 }))).rejects.toMatchObject({ code: 'expired' });
    await expect(verify(token({ sub: 'x' }, 'other'))).rejects.toMatchObject({ code: 'unknown-key' });
    await expect(verify('not-a-jwt')).rejects.toBeInstanceOf(JwtError);
  });

  it('turns persona claims into the dev actor the services accept', () => {
    const personas = { 'admin-a1': { uid: '01A1', email: 'a@example.test', name: 'A', type: 'user' as const, memberships: { F1: 'admin' as const } } };
    expect(actorFromClaims({ sub: 'admin-a1', iat: 100 }, personas)).toEqual({
      userId: '01A1',
      memberships: { F1: 'admin' },
      type: 'user',
      email: 'a@example.test',
      name: 'A',
      authTime: 100,
    });
    expect(actorFromClaims({ sub: 'someone' }, personas)).toEqual({ userId: 'someone', memberships: {}, type: 'user' });
    expect(actorFromClaims({}, personas)).toBeUndefined();
  });
});

describe('event routing (Streams -> Pipe -> rules -> SQS)', () => {
  const detail = { specversion: '1.0', id: 'E1', type: 'mfp.family.ItemCreated.v1', source: 'mfp/servico-identidade-familia', familyid: 'F1' };
  const record = (eventName: 'INSERT' | 'MODIFY', entity: string) => ({
    eventName,
    dynamodb: {
      NewImage: {
        PK: { S: 'FAMILY#F1' },
        SK: { S: 'EVENT#E1' },
        entity: { S: entity },
        detail: { M: { specversion: { S: '1.0' }, id: { S: 'E1' }, type: { S: detail.type }, source: { S: detail.source }, familyid: { S: 'F1' } } },
      },
    },
  });

  it('keeps only inserted outbox items', () => {
    expect(outboxEvent(record('INSERT', 'Event'))).toEqual(detail);
    expect(outboxEvent(record('MODIFY', 'Event'))).toBeUndefined();
    expect(outboxEvent(record('INSERT', 'Item'))).toBeUndefined();
  });

  it('wraps the CloudEvent in the EventBridge envelope the projector parses', () => {
    expect(toEventBridgeEnvelope(detail)).toMatchObject({ 'detail-type': detail.type, source: detail.source, detail });
  });

  it('delivers to every subscribed consumer once', () => {
    expect(consumersFor('mfp.family.ItemCreated.v1', services)).toEqual(['servico-identidade-familia']);
    expect(consumersFor('mfp.nutrition.X.v1', services)).toEqual([]);
  });

  it('deletes only the messages the projector did not report as failed', () => {
    const received = [
      { messageId: 'm1', receiptHandle: 'r1' },
      { messageId: 'm2', receiptHandle: 'r2' },
    ];
    expect(succeededMessages(received, [{ itemIdentifier: 'm2' }])).toEqual([{ messageId: 'm1', receiptHandle: 'r1' }]);
  });
});

describe('profiles', () => {
  it('full profile runs services against DynamoDB Local with a projector; memory profile needs no Docker', () => {
    const full = processesFor('full', services, env);
    expect(full.map((p) => p.name)).toEqual(
      expect.arrayContaining(['gateway', 'event-router', 'servico-identidade-familia-command', 'servico-identidade-familia-projector']),
    );
    const memory = processesFor('memory', services, env);
    expect(memory.some((p) => p.name === 'gateway' || p.name.endsWith('-projector'))).toBe(false);
    expect(memory.find((p) => p.name === 'servico-identidade-familia-query')?.env).toEqual({ SERVICE_ENV: 'local', STORE: 'memory', PORT: '4111' });
  });

  it('the workers of a service have their queue, the key of the command side and only their events', () => {
    const planner = loadServices().filter(({ slug }) => slug === 'planner');
    const consumer = 'servico-tarefas-e-calendario-calendar-sync';
    const specs = processesFor('full', planner, env);
    const vars = (name: string) => specs.find((p) => p.name === `servico-tarefas-e-calendario-${name}`)?.env;
    expect(vars('calendar-sync')).toEqual(vars('command'));
    expect(vars('reminders')).toEqual(vars('command'));
    expect(vars('calendar-sync')).toMatchObject({ CALENDAR_SYNC_QUEUE_URL: `http://localhost:9324/000000000000/mfp-local-${consumer}-projector`, CALENDAR_LOCAL_KEY: expect.stringMatching(/^.{44}$/) });
    expect(vars('query')).not.toHaveProperty('CALENDAR_LOCAL_KEY');
    expect(processesFor('memory', planner, env).some((p) => /-(calendar-sync|reminders)$/.test(p.name))).toBe(false);
    expect(consumersFor('mfp.family.MemberLeft.v1', planner)).toContain(consumer);
    expect(consumersFor('mfp.planner.TaskCreated.v1', planner)).toEqual(['servico-tarefas-e-calendario', 'servico-tarefas-e-calendario-reminders']);
  });

  it('the notifications service has one table, read by both sides, and a worker that only listens', () => {
    const notifications = loadServices().filter(({ slug }) => slug === 'notifications');
    const specs = processesFor('full', notifications, env).filter(({ component }) => component === 'servico-notificacoes');
    expect(specs.map(({ name }) => name)).toEqual(['command', 'query', 'intake', 'delivery'].map((part) => `servico-notificacoes-${part}`));
    expect(new Set(specs.map((p) => p.env.TABLE_NAME))).toEqual(new Set(['mfp-local-servico-notificacoes-write']));
    expect(specs[3]?.env).toMatchObject({ DELIVERY_QUEUE_URL: expect.stringContaining('mfp-local-servico-notificacoes-delivery-projector') });
    // The planner encrypts the titles with the key this service opens them with.
    const planner = processesFor('full', loadServices().filter(({ slug }) => slug === 'planner'), env);
    expect(specs[3]?.env.REMINDER_LOCAL_KEY).toBe(planner.find(({ name }) => name.endsWith('-reminders'))?.env.REMINDER_LOCAL_KEY);
    expect(consumersFor('mfp.planner.ReminderScheduled.v1', notifications)).toEqual(['servico-notificacoes-intake']);
    expect(consumersFor('mfp.planner.TaskCreated.v1', notifications)).toEqual([]);
  });

  it('--only keeps the edge and rejects unknown components', () => {
    const selected = selectProcesses(processesFor('full', services, env), ['servico-identidade-familia']);
    expect(new Set(selected.map((p) => p.component))).toEqual(new Set(['gateway', 'event-router', 'servico-identidade-familia']));
    expect(() => selectProcesses(processesFor('full', services, env), ['nope'])).toThrow(/unknown component/);
  });
});

describe('hybrid-dev profile (real login of the dev Cognito pool)', () => {
  const issuer = 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_pool';
  const hybrid = () => ({
    cognito: { region: 'us-east-1', userPoolId: 'us-east-1_pool', domain: 'https://auth.example', clients: { 'web-app': 'web', 'app-android': 'and', 'app-ios': 'ios' } },
    devApiBaseUrl: 'https://api.example',
  });
  const unsigned = (claims: Record<string, unknown>) =>
    `${Buffer.from('{"alg":"RS256"}').toString('base64url')}.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.sig`;

  it('routes Cognito tokens to the Cognito verifier and checks token use and client', async () => {
    const local = async () => ({ sub: 'admin-a1', iss: 'local' });
    const cognito = { issuer, clients: ['web', 'and'], verify: async (token: string) => JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()) };
    const verify = createTokenVerifier(local, cognito);
    await expect(verify(unsigned({ iss: 'http://localhost:4010/mfp-local', sub: 'admin-a1' }))).resolves.toEqual({ sub: 'admin-a1', iss: 'local' });
    const access = { iss: issuer, sub: 'u1', token_use: 'access', client_id: 'web', 'mfp:uid': 'u1' };
    await expect(verify(unsigned(access))).resolves.toMatchObject({ 'mfp:uid': 'u1' });
    await expect(verify(unsigned({ ...access, token_use: 'id' }))).rejects.toBeInstanceOf(JwtError);
    await expect(verify(unsigned({ ...access, client_id: 'other' }))).rejects.toBeInstanceOf(JwtError);
    // Without the hybrid profile a Cognito token goes to the local issuer, which does not know its key.
    await expect(createTokenVerifier(async () => { throw new JwtError('unknown-key'); })(unsigned(access))).rejects.toBeInstanceOf(JwtError);
  });

  it('takes the actor from mfp:uid and drops the dev memberships', () => {
    const actor = actorFromClaims(
      { sub: 'cognito-sub', 'mfp:uid': 'cognito-sub', 'mfp:memberships': '01FAM:admin', email: 'a@example.com', name: 'Ana', auth_time: 10 },
      {},
    );
    expect(actor).toEqual({ userId: 'cognito-sub', memberships: {}, type: 'user', email: 'a@example.com', name: 'Ana', authTime: 10 });
  });

  it('gives the web-app the dev Cognito login and, with --api dev, the dev API', () => {
    const hybridEnv = { ...env, MFP_LOCAL_LOGIN: 'cognito-dev', MFP_LOCAL_API: 'local' };
    const web = localRuntimeConfig('web-app', hybridEnv, hybrid) as { apiBaseUrl: string; auth: Record<string, unknown> };
    expect(web.apiBaseUrl).toBe('');
    expect(web.auth).toMatchObject({ domain: 'https://auth.example', clientId: 'web', identityProvider: 'Google', redirectPath: '/app/auth/callback' });
    const remote = localRuntimeConfig('web-app', { ...hybridEnv, MFP_LOCAL_API: 'dev' }, hybrid) as { apiBaseUrl: string };
    expect(remote.apiBaseUrl).toBe('https://api.example');
    const admin = localRuntimeConfig('web-admin-app', hybridEnv, hybrid) as { auth: Record<string, unknown> };
    expect(admin.auth.clientId).toBe('mfp-local-web-admin-app');
  });

  it('gives the landing (invite preview) the dev API only with --api dev', () => {
    const hybridEnv = { ...env, MFP_LOCAL_LOGIN: 'cognito-dev', MFP_LOCAL_API: 'local' };
    expect((localRuntimeConfig('landing-page', hybridEnv, hybrid) as { apiBaseUrl: string }).apiBaseUrl).toBe('');
    expect((localRuntimeConfig('landing-page', { ...hybridEnv, MFP_LOCAL_API: 'dev' }, hybrid) as { apiBaseUrl: string }).apiBaseUrl).toBe('https://api.example');
  });

  it('hybrid-dev runs the full set; with --api dev only the edge and the web frontends', () => {
    const local = processesFor('hybrid-dev', services, env);
    expect(local.find((p) => p.name === 'gateway')?.env).toEqual({ MFP_LOCAL_LOGIN: 'cognito-dev', MFP_LOCAL_API: 'local' });
    expect(local.some((p) => p.name === 'servico-identidade-familia-command')).toBe(true);
    const remote = processesFor('hybrid-dev', services, env, { api: 'dev' });
    expect(remote.some((p) => p.name.startsWith('servico-') || p.name === 'event-router' || p.name === 'web-admin-app')).toBe(false);
    expect(remote.find((p) => p.name === 'gateway')?.env).toMatchObject({ MFP_LOCAL_API: 'dev' });
    expect(needsDocker('hybrid-dev')).toBe(true);
    expect(needsDocker('hybrid-dev', { api: 'dev' })).toBe(false);
  });
});
