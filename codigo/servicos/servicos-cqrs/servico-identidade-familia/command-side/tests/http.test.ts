import { Headers, commandPath, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { PEOPLE, TERMS, commandUrl, makeHarness } from './helpers.ts';

const actor = (who: { userId: string; email: string; name: string }) => JSON.stringify({ ...who, memberships: {} });

describe('HTTP do lado command', () => {
  it('usa o formato de path do contrato', () => {
    expect(commandUrl('CreateFamily')).toBe(commandPath(SERVICE_SLUG as 'family', API_MAJOR, 'CreateFamily'));
  });

  it('responde 200 CommandAccepted com cabeçalhos de correlação', async () => {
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

  it('repetição idempotente não duplica estado nem evento', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const a = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' }, { key: 'same-key-0001' });
    const b = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' }, { key: 'same-key-0001' });
    expect(b.body).toEqual(a.body);
    expect(h.repo.families.size).toBe(1);
    expect(h.eventTypes()).toEqual(['UserAccountRegistered', 'FamilyCreated', 'MemberJoined']);
  });

  it('sem Idempotency-Key -> 400; sem autenticação -> 401; corpo fora do contrato -> 400', async () => {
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

  it('operador do backoffice (`admin`) não executa commands de família', async () => {
    const h = await makeHarness();
    const reply = await h.send({ ...PEOPLE.guilherme, type: 'admin' }, 'RegisterUserAccount', { termsVersion: TERMS });
    expect(reply.status).toBe(403);
    expect(reply.body.code).toBe('user-required');
  });
});
