import { Headers, commandPath, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { PEOPLE, TERMS, commandUrl, makeHarness } from './helpers.ts';

const actor = (who: { userId: string; email: string; name: string }) => JSON.stringify({ ...who, memberships: {} });

describe('HTTP do lado command', () => {
  it('uses the contract path format', () => {
    expect(commandUrl('CreateFamily')).toBe(commandPath(SERVICE_SLUG as 'family', API_MAJOR, 'CreateFamily'));
  });

  it('answers 200 CommandAccepted with correlation headers', async () => {
    const { app, repo } = await makeHarness();
    const res = await app.inject({
      method: 'POST',
      url: commandUrl('RegisterUserAccount'),
      headers: { 'x-dev-actor': actor(PEOPLE.guilherme), [Headers.idempotencyKey]: 'key-http-0001', [Headers.correlationId]: 'corr-9' },
      payload: { termsVersion: TERMS },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers[Headers.correlationId]).toBe('corr-9');
    expect(res.json()).toMatchObject({ commandId: 'key-http-0001', status: 'completed', aggregateId: PEOPLE.guilherme.userId });
    expect(repo.outbox[0]?.correlationid).toBe('corr-9');
  });

  it('idempotent retry does not duplicate state or event', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const a = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' }, { key: 'same-key-0001' });
    const b = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' }, { key: 'same-key-0001' });
    expect(b.body).toEqual(a.body);
    expect(h.repo.families.size).toBe(1);
    expect(h.eventTypes()).toEqual(['UserAccountRegistered', 'FamilyCreated', 'MemberJoined']);
  });

  it('no Idempotency-Key -> 400; no authentication -> 401; body outside the contract -> 400', async () => {
    const { app } = await makeHarness();
    const noKey = await app.inject({
      method: 'POST',
      url: commandUrl('CreateFamily'),
      headers: { 'x-dev-actor': actor(PEOPLE.guilherme) },
      payload: { name: 'Casa' },
    });
    expect(noKey.statusCode).toBe(400);
    expect(noKey.headers['content-type']).toContain('application/problem+json');
    const anonymous = await app.inject({
      method: 'POST',
      url: commandUrl('CreateFamily'),
      headers: { [Headers.idempotencyKey]: 'key-http-0002' },
      payload: { name: 'Casa' },
    });
    expect(anonymous.statusCode).toBe(401);
    const invalid = await app.inject({
      method: 'POST',
      url: commandUrl('CreateFamily'),
      headers: { 'x-dev-actor': actor(PEOPLE.guilherme), [Headers.idempotencyKey]: 'key-http-0003' },
      payload: { name: '', surprise: true },
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json<ProblemDetails>().errors?.length).toBeGreaterThanOrEqual(2);
  });

  it('backoffice operator (`admin`) does not run family commands', async () => {
    const h = await makeHarness();
    const reply = await h.send({ ...PEOPLE.guilherme, type: 'admin' }, 'RegisterUserAccount', { termsVersion: TERMS });
    expect(reply.status).toBe(403);
    expect(reply.body.code).toBe('user-required');
  });
});
