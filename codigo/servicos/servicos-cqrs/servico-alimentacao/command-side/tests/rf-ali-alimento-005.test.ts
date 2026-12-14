import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-005 Cadastrar alimento próprio', () => {
  it('[RF-ALI-ALIMENTO-005] C01 Cadastro válido', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, category: 'bread-and-bakery' });
    expect(h.food(foodId)).toMatchObject({
      familyId: FAMILY,
      name: BOLO.name,
      per100: { kcal: 259, proteinG: 8, carbsG: 50, fatG: 3 },
      fromBaseFoodId: null,
      verified: false,
      createdBy: MEMBERS.marina,
      version: 1,
    });
  });

  it('[RF-ALI-ALIMENTO-005] C02 Dados obrigatórios ausentes', async () => {
    const h = await makeHarness();
    const { values: _v, ...semValores } = BOLO;
    expect((await h.send(PEOPLE.marina, 'CreateFood', semValores)).status).toBe(400);
    const { name: _n, ...semNome } = BOLO;
    expect((await h.send(PEOPLE.marina, 'CreateFood', semNome)).status).toBe(400);
    expect((await h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, name: '   ' })).status).toBeGreaterThanOrEqual(400);
    expect(h.store.records.size).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-005] C03 Valores impossíveis', async () => {
    const h = await makeHarness();
    const over = await h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, values: { kcal: 500, proteinG: 60, carbsG: 50, fatG: 10 } });
    expect(over.status).toBe(422);
    expect(over.body.code).toBe('macros-over-100');
    expect((await h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, values: { kcal: 100, proteinG: -1, carbsG: 10, fatG: 1 } })).status).toBe(400);
  });

  it('código de barras é único no catálogo da família (RN-ALI-ALIMENTO-006)', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'CreateFood', { ...BOLO, barcode: '7890000000017' });
    const dup = await h.send(PEOPLE.guilherme, 'CreateFood', { ...BOLO, name: 'Outro pão', barcode: '7890000000017' });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('barcode-in-family');
  });
});

describe('RF-ALI-ALIMENTO-005 concorrência (RN-ALI-ALIMENTO-006)', () => {
  it('dois cadastros ao mesmo tempo com o mesmo código de barras: só um entra', async () => {
    const h = await makeHarness();
    const [a, b] = await Promise.all([
      h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, barcode: '7890000000017' }),
      h.send(PEOPLE.guilherme, 'CreateFood', { ...BOLO, name: 'Outro pão', barcode: '7890000000017' }),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    expect([a, b].find((r) => r.status === 409)?.body.code).toBe('barcode-in-family');
    expect(h.eventTypes()).toEqual(['FoodCreated']);
  });

  it('excluir o alimento libera o código de barras', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, barcode: '7890000000017' });
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    await h.ok(PEOPLE.marina, 'CreateFood', { ...BOLO, barcode: '7890000000017' });
  });
});
