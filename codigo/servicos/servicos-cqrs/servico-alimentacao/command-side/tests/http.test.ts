import { Headers, commandPath } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { BOLO, KEY, PEOPLE, commandUrl, devActor, makeHarness } from './helpers.ts';

describe('commands over HTTP', () => {
  it('uses the contract path format', () => {
    expect(commandUrl('CreateFood')).toBe(commandPath(SERVICE_SLUG as 'nutrition', API_MAJOR, 'CreateFood'));
  });

  it('an idempotent retry duplicates neither state nor event', async () => {
    const { app, store } = await makeHarness();
    const post = () =>
      app.inject({ method: 'POST', url: commandUrl('CreateFood'), headers: { 'x-dev-actor': devActor(PEOPLE.guilherme.userId), [Headers.idempotencyKey]: KEY }, payload: BOLO });
    const a = await post();
    const b = await post();
    expect(a.statusCode).toBe(200);
    expect(b.json()).toEqual(a.json());
    expect(store.records.size).toBe(1);
    expect(store.outbox).toHaveLength(1);
  });

  it('invalid body -> 400; no authentication -> 401; another family -> 403', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.guilherme, 'CreateFood', { ...BOLO, surprise: true })).status).toBe(400);
    expect((await h.send(PEOPLE.outsider, 'CreateFood', BOLO)).status).toBe(403);
    const anonymous = await h.app.inject({ method: 'POST', url: commandUrl('CreateFood'), headers: { [Headers.idempotencyKey]: KEY }, payload: BOLO });
    expect(anonymous.statusCode).toBe(401);
  });

  it('events carry only references (RNF-PRIV-004)', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'CreateFood', BOLO);
    expect(h.store.outbox[0]).toMatchObject({ type: 'mfp.nutrition.FoodCreated.v1', subject: `food/${foodId}`, data: { foodId, fromBaseFoodId: null } });
    expect(JSON.stringify(h.store.outbox[0])).not.toContain('padaria');
  });
});
