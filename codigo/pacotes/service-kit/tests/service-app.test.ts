import { commandPath, Headers, queryPath, type CommandAccepted, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import {
  DomainError,
  ForbiddenError,
  assertFamilyMember,
  createServiceApp,
  registerCommand,
  registerQuery,
  type ServiceApp,
} from '../src/index.ts';
import { InMemoryIdempotencyStore, devHeaderIdentity, isLocalEnv } from '../src/local/index.ts';

const FAMILY = '01JF8Y0000000000000000FAM1';
const OTHER_FAMILY = '01JF8Y0000000000000000FAM2';
const devActor = (userId = 'user-1', memberships: Record<string, string> = { [FAMILY]: 'admin' }) =>
  JSON.stringify({ userId, memberships });
const KEY = '0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b';

const bodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['familyId', 'name'],
  properties: { familyId: { type: 'string', minLength: 1 }, name: { type: 'string', minLength: 1, maxLength: 20 } },
} as const;

interface Harness {
  app: ServiceApp;
  logs: Array<Record<string, unknown>>;
  executed: { count: number };
}

const build = (overrides: { env?: string } = {}): Harness => {
  const logs: Array<Record<string, unknown>> = [];
  const executed = { count: 0 };
  const env = overrides.env ?? 'test';
  const app = createServiceApp({
    service: 'servico-demo',
    side: 'command',
    env,
    idempotencyStore: new InMemoryIdempotencyStore(),
    ...(isLocalEnv(env) ? { localIdentity: devHeaderIdentity } : {}),
    logStream: { write: (line) => void logs.push(JSON.parse(line) as Record<string, unknown>) },
    pseudonymSecret: 'test-secret',
  });
  registerCommand<{ familyId: string; name: string }, { name: string }>(app, {
    slug: 'demo',
    major: 1,
    name: 'CreateThing',
    bodySchema,
    handler: ({ actor, body }) => {
      assertFamilyMember(actor, body.familyId);
      if (body.name === 'boom') throw new Error('failure with user data: joao@example.com');
      if (body.name === 'rule') throw new DomainError('thing-rule', 'regra violada');
      executed.count += 1;
      return Promise.resolve({ aggregateId: `thing-${executed.count}`, result: { name: body.name } });
    },
  });
  registerQuery<{ familyId: string }, { familyId: string }>(app, {
    slug: 'demo',
    major: 1,
    name: 'GetThing',
    querySchema: {
      type: 'object',
      additionalProperties: false,
      required: ['familyId'],
      properties: { familyId: { type: 'string' } },
    },
    handler: ({ actor, query }) => {
      assertFamilyMember(actor, query.familyId);
      return Promise.resolve({ familyId: query.familyId });
    },
  });
  return { app, logs, executed };
};

const post = (app: ServiceApp, body: unknown, headers: Record<string, string> = {}) =>
  app.inject({
    method: 'POST',
    url: '/api/demo/v1/commands/CreateThing',
    headers: { 'x-dev-actor': devActor(), [Headers.idempotencyKey]: KEY, ...headers },
    payload: body as object,
  });

describe('paths', () => {
  it('seguem o formato do contrato (@mfp/contracts)', async () => {
    const { app } = build();
    expect(app.hasRoute({ method: 'POST', url: commandPath('family', 1, 'CreateThing') })).toBe(false);
    expect(app.hasRoute({ method: 'POST', url: '/api/demo/v1/commands/CreateThing' })).toBe(true);
    expect(commandPath('family', 1, 'X')).toBe('/api/family/v1/commands/X');
    expect(queryPath('family', 1, 'X')).toBe('/api/family/v1/queries/X');
    await app.close();
  });
});

describe('correlation and traceparent', () => {
  it('generates X-Correlation-Id and traceparent when missing and returns them', async () => {
    const { app } = build();
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.headers[Headers.correlationId]).toMatch(/^[0-9a-f-]{36}$/);
    expect(res.headers[Headers.traceparent]).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
    await app.close();
  });

  it('propaga o X-Correlation-Id e continua o trace recebido com novo span', async () => {
    const { app, logs } = build();
    const traceId = '4bf92f3577b34da6a3ce929d0e0e4736';
    const res = await post(
      app,
      { familyId: FAMILY, name: 'a' },
      { [Headers.correlationId]: 'corr-123', [Headers.traceparent]: `00-${traceId}-00f067aa0ba902b7-01` },
    );
    expect(res.statusCode).toBe(200);
    expect(res.headers[Headers.correlationId]).toBe('corr-123');
    const tp = String(res.headers[Headers.traceparent]);
    expect(tp.startsWith(`00-${traceId}-`)).toBe(true);
    expect(tp).not.toContain('00f067aa0ba902b7-');
    const line = logs.find((l) => l.message === 'request completed');
    expect(line).toMatchObject({
      service: 'servico-demo',
      side: 'command',
      env: 'test',
      level: 'INFO',
      correlation_id: 'corr-123',
      trace_id: traceId,
      operation: 'CreateThing',
      outcome: 'ok',
    });
    expect(line?.timestamp).toMatch(/^\d{4}-\d\d-\d\dT/);
    await app.close();
  });
});

describe('logs', () => {
  it('pseudonymizes actor/family and never logs plain ids, token or body', async () => {
    const { app, logs } = build();
    await post(app, { familyId: FAMILY, name: 'segredo-no-corpo' }, { authorization: 'Bearer abc.def.ghi' });
    const raw = JSON.stringify(logs);
    expect(raw).not.toContain('abc.def.ghi');
    expect(raw).not.toContain('segredo-no-corpo');
    expect(raw).not.toContain('user-1');
    expect(raw).not.toContain(FAMILY);
    const line = logs.find((l) => l.message === 'request completed');
    expect(line?.actor_hash).toMatch(/^[0-9a-f]{16}$/);
    expect(line?.family_hash).toMatch(/^[0-9a-f]{16}$/);
    await app.close();
  });

  it('redacts sensitive fields passed to the logger', async () => {
    const { app, logs } = build();
    app.log.info({ req: { headers: { authorization: 'Bearer zzz' } }, user: { email: 'a@b.c' } }, 'probe');
    const raw = JSON.stringify(logs.filter((l) => l.message === 'probe'));
    expect(raw).not.toContain('zzz');
    expect(raw).not.toContain('a@b.c');
    expect(raw).toContain('[REDACTED]');
    await app.close();
  });
});

describe('erros RFC 9457', () => {
  it('validation -> 400 problem+json with errors[] and correlationId', async () => {
    const { app } = build();
    const res = await post(app, { familyId: FAMILY, extra: 1 }, { [Headers.correlationId]: 'c-1' });
    expect(res.statusCode).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    const problem = res.json<ProblemDetails & { traceId: string }>();
    expect(problem).toMatchObject({
      type: 'https://my-family-pal.com/errors/validation-failed',
      status: 400,
      code: 'validation-failed',
      correlationId: 'c-1',
      instance: '/api/demo/v1/commands/CreateThing',
    });
    expect(problem.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(problem.errors?.map((e) => e.pointer).sort()).toEqual(['/extra', '/name']);
    await app.close();
  });

  it('domain error -> 422; authorization -> 403; no actor -> 401', async () => {
    const { app } = build();
    const rule = await post(app, { familyId: FAMILY, name: 'rule' });
    expect(rule.statusCode).toBe(422);
    expect(rule.json<ProblemDetails>().code).toBe('thing-rule');

    const denied = await post(app, { familyId: OTHER_FAMILY, name: 'x' });
    expect(denied.statusCode).toBe(403);
    expect(denied.json<ProblemDetails>().code).toBe('not-a-family-member');

    const anon = await app.inject({
      method: 'POST',
      url: '/api/demo/v1/commands/CreateThing',
      headers: { [Headers.idempotencyKey]: KEY },
      payload: { familyId: FAMILY, name: 'x' },
    });
    expect(anon.statusCode).toBe(401);
    expect(anon.json<ProblemDetails>().type).toBe('https://my-family-pal.com/errors/unauthenticated');
    await app.close();
  });

  it('unexpected error -> generic 500 without leaking the message; unknown route -> 404', async () => {
    const { app, logs } = build();
    const res = await post(app, { familyId: FAMILY, name: 'boom' });
    expect(res.statusCode).toBe(500);
    expect(res.payload).not.toContain('joao@example.com');
    expect(res.json<ProblemDetails>().code).toBe('internal-error');
    expect(logs.some((l) => l.error_code === 'internal-error')).toBe(true);

    const missing = await app.inject({ method: 'GET', url: '/nada' });
    expect(missing.statusCode).toBe(404);
    expect(missing.json<ProblemDetails>().code).toBe('route-not-found');
    await app.close();
  });
});

describe('Idempotency-Key em commands', () => {
  it('missing -> 400 problem+json and the handler does not run', async () => {
    const { app, executed } = build();
    const res = await app.inject({
      method: 'POST',
      url: '/api/demo/v1/commands/CreateThing',
      headers: { 'x-dev-actor': devActor() },
      payload: { familyId: FAMILY, name: 'a' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.json<ProblemDetails>().errors?.[0]?.pointer).toBe('header:idempotency-key');
    expect(executed.count).toBe(0);
    await app.close();
  });

  it('retry with the same key and body replays the response without running again', async () => {
    const { app, executed } = build();
    const first = await post(app, { familyId: FAMILY, name: 'a' });
    const second = await post(app, { name: 'a', familyId: FAMILY });
    expect(first.statusCode).toBe(200);
    expect(first.json<CommandAccepted>()).toMatchObject({ commandId: KEY, status: 'completed', aggregateId: 'thing-1' });
    expect(second.statusCode).toBe(200);
    expect(second.json()).toEqual(first.json());
    expect(second.headers['idempotent-replayed']).toBe('true');
    expect(executed.count).toBe(1);
    await app.close();
  });

  it('same key with a different body -> 409; another user with the same key runs again', async () => {
    const { app, executed } = build();
    await post(app, { familyId: FAMILY, name: 'a' });
    const conflict = await post(app, { familyId: FAMILY, name: 'b' });
    expect(conflict.statusCode).toBe(409);
    expect(conflict.json<ProblemDetails>().code).toBe('idempotency-key-reuse');
    const other = await post(app, { familyId: FAMILY, name: 'a' }, { 'x-dev-actor': devActor('user-2') });
    expect(other.statusCode).toBe(200);
    expect(executed.count).toBe(2);
    await app.close();
  });
});

describe('authentication', () => {
  it('queries require an actor and check the body family against the memberships', async () => {
    const { app } = build();
    const ok = await app.inject({
      method: 'GET',
      url: `/api/demo/v1/queries/GetThing?familyId=${FAMILY}`,
      headers: { 'x-dev-actor': devActor() },
    });
    expect(ok.statusCode).toBe(200);
    const denied = await app.inject({
      method: 'GET',
      url: `/api/demo/v1/queries/GetThing?familyId=${OTHER_FAMILY}`,
      headers: { 'x-dev-actor': devActor() },
    });
    expect(denied.statusCode).toBe(403);
    await app.close();
  });

  it('the development header is ignored without the local identity, which the factory refuses outside local/test', async () => {
    const app = createServiceApp({ service: 's', side: 'query', env: 'dev', logLevel: 'silent' });
    registerQuery(app, {
      slug: 'demo',
      major: 1,
      name: 'Ping',
      querySchema: { type: 'object' },
      handler: () => Promise.resolve({ ok: true }),
    });
    const res = await app.inject({ method: 'GET', url: '/api/demo/v1/queries/Ping', headers: { 'x-dev-actor': devActor() } });
    expect(res.statusCode).toBe(401);
    await app.close();
    expect(() => createServiceApp({ service: 's', side: 'query', env: 'prod', localIdentity: devHeaderIdentity, pseudonymSecret: 'x' })).toThrow(
      /prod/,
    );
    expect(() => createServiceApp({ service: 's', side: 'query', env: 'dev', localIdentity: devHeaderIdentity })).toThrow(/dev/);
    expect(() => createServiceApp({ service: 's', side: 'query', env: 'prod' })).toThrow(/pseudonymSecret/);
  });

  it('assertFamilyMember throws ForbiddenError', () => {
    expect(() => assertFamilyMember({ userId: 'u', familyId: undefined, roles: [], memberships: {}, type: 'user' }, 'f')).toThrow(
      ForbiddenError,
    );
  });
});
