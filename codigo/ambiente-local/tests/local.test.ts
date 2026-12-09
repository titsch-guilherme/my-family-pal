import { generateKeyPairSync, sign } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { consumersFor, outboxEvent, toEventBridgeEnvelope } from '../src/event-router.ts';
import { actorFromClaims } from '../src/gateway.ts';
import { createJwtVerifier, JwtError } from '../src/jwt.ts';
import { processesFor, selectProcesses } from '../src/processes.ts';
import { succeededMessages } from '../src/projector-runner.ts';
import { localRuntimeConfig, resolveRoute } from '../src/routes.ts';
import { port, serviceEnv, type ServiceDefinition } from '../src/settings.ts';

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

  it('--only keeps the edge and rejects unknown components', () => {
    const selected = selectProcesses(processesFor('full', services, env), ['servico-identidade-familia']);
    expect(new Set(selected.map((p) => p.component))).toEqual(new Set(['gateway', 'event-router', 'servico-identidade-familia']));
    expect(() => selectProcesses(processesFor('full', services, env), ['nope'])).toThrow(/unknown component/);
  });
});
