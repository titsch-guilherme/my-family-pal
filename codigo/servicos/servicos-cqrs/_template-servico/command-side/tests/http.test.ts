import { Headers, commandPath, type CommandAccepted, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { FAMILY, KEY, OTHER_FAMILY, devActor, makeApp } from './helpers.ts';

const URL = `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/CreateItem`;

const post = (app: Awaited<ReturnType<typeof makeApp>>['app'], payload: object, headers: Record<string, string> = {}) =>
  app.inject({
    method: 'POST',
    url: URL,
    headers: { 'x-dev-actor': devActor(), [Headers.idempotencyKey]: KEY, ...headers },
    payload,
  });

describe('POST commands/CreateItem (HTTP)', () => {
  it('usa o formato de path do contrato', () => {
    expect(URL).toBe(commandPath(SERVICE_SLUG as 'family', API_MAJOR, 'CreateItem'));
  });

  it('cria o item (200 CommandAccepted) e devolve cabeçalhos de correlação', async () => {
    const { app, items } = await makeApp();
    const res = await post(app, { familyId: FAMILY, name: 'Leite', quantity: 2 }, { [Headers.correlationId]: 'corr-9' });
    expect(res.statusCode).toBe(200);
    expect(res.headers[Headers.correlationId]).toBe('corr-9');
    expect(res.json<CommandAccepted<{ version: number }>>()).toMatchObject({
      commandId: KEY,
      status: 'completed',
      result: { version: 1 },
    });
    expect(items.items.size).toBe(1);
    expect(items.outbox[0]?.correlationid).toBe('corr-9');
    await app.close();
  });

  it('repetição idempotente não duplica estado nem evento', async () => {
    const { app, items } = await makeApp();
    const a = await post(app, { familyId: FAMILY, name: 'Leite' });
    const b = await post(app, { familyId: FAMILY, name: 'Leite' });
    expect(b.json()).toEqual(a.json());
    expect(items.items.size).toBe(1);
    expect(items.outbox).toHaveLength(1);
    await app.close();
  });

  it('Idempotency-Key ausente -> 400 problem+json', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'POST',
      url: URL,
      headers: { 'x-dev-actor': devActor() },
      payload: { familyId: FAMILY, name: 'x' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    await app.close();
  });

  it('corpo inválido -> 400 com errors[]; regra de domínio -> 422; outra família -> 403', async () => {
    const { app } = await makeApp();
    const invalid = await post(app, { familyId: FAMILY, name: '', surprise: true });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json<ProblemDetails>().errors?.length).toBeGreaterThanOrEqual(2);

    const rule = await post(app, { familyId: FAMILY, name: '   ' }, { [Headers.idempotencyKey]: 'another-key-0001' });
    expect(rule.statusCode).toBe(422);
    expect(rule.json<ProblemDetails>().code).toBe('invalid-item-name');

    const denied = await post(app, { familyId: OTHER_FAMILY, name: 'x' }, { [Headers.idempotencyKey]: 'another-key-0002' });
    expect(denied.statusCode).toBe(403);
    await app.close();
  });

  it('sem autenticação -> 401', async () => {
    const { app } = await makeApp();
    const res = await app.inject({
      method: 'POST',
      url: URL,
      headers: { [Headers.idempotencyKey]: KEY },
      payload: { familyId: FAMILY, name: 'x' },
    });
    expect(res.statusCode).toBe(401);
    await app.close();
  });
});
