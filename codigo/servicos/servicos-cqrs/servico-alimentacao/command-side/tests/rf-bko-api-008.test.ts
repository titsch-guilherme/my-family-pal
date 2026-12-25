// Errors, limits and safe repetition of the management commands of the nutrition service (RF-BKO-API-008).
import { describe, expect, it } from 'vitest';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { adminFoodCommands } from '../src/application/admin-food-commands.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { BOLO, FAMILY, NOW } from './helpers.ts';

const FOOD = { ...BOLO, familyId: FAMILY };

describe('management commands of the nutrition service', () => {
  it('[RF-BKO-API-008] C01 Repetição com a mesma chave: answers the first result, and creates nothing twice', async () => {
    const h = await makeAdminHarness();
    const { body } = await h.preview('bia', 'AdminCreateFood', FOOD);
    const send = () => h.admin('bia', 'AdminCreateFood', { ...FOOD, reason: REASON, confirmationId: body.result.confirmationId }, 'same-key-000001');
    const first = await send();
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(await send()).toEqual(first);
    expect(h.eventTypes()).toEqual(['FoodCreated']);
    expect(h.trail.records.filter(({ result }) => result === 'done')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C02 Limite de chamadas: the 21st call of the second is refused, and only that operator waits', async () => {
    const h = await makeAdminHarness();
    const call = (as: string) => h.preview(as, 'AdminCreateFood', FOOD);
    const answers = await Promise.all(Array.from({ length: 25 }, () => call('bia')));
    expect(answers.filter(({ status }) => status !== 429)).toHaveLength(20);
    expect(answers.at(-1)).toMatchObject({ status: 429, retryAfter: '1', body: { code: 'rate_limited' } });
    expect((await call('rafa')).status).not.toBe(429);
    expect(h.trail.records.filter(({ code }) => code === 'rate_limited')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C03 Formato de erro: the use case refuses with a stable code and status', async () => {
    const { store, directory } = await makeAdminHarness();
    const { deleteFood } = adminFoodCommands({ store, directory, baseCatalog: new MemoryBaseCatalog([]), clock: { now: () => NOW }, ids: { next: () => 'UC1' } });
    await expect(deleteFood.preview({ familyId: FAMILY, foodId: 'nope' }, { operator: { operatorId: 'bia' } } as never)).rejects.toMatchObject({ code: 'food-not-found', status: 404 });
  });

  it('[RF-BKO-API-008] C03 Formato de erro: every refusal is a problem, with the code and the correlation id', async () => {
    const h = await makeAdminHarness();
    const target = { familyId: FAMILY, foodId: 'nope' };
    const refusals = [
      [await h.preview('caio', 'AdminDeleteFood', target), 403, 'role_not_allowed'],
      [await h.admin('bia', 'AdminDeleteFood', { ...target, dryRun: true }), 400, 'reason_required'],
      [await h.preview('bia', 'AdminDeleteFood', { familyId: FAMILY }), 400, 'validation-failed'],
      [await h.preview('bia', 'AdminDeleteFood', target), 404, 'food-not-found'],
    ] as const;
    for (const [{ status, body }, expected, code] of refusals) {
      expect(status, code).toBe(expected);
      expect(body).toMatchObject({ type: `https://my-family-pal.com/errors/${code}`, title: expect.any(String), status, code, detail: expect.any(String), correlationId: expect.any(String) });
    }
  });
});
