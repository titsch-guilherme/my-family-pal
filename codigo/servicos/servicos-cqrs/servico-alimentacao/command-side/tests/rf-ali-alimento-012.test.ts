import { describe, expect, it } from 'vitest';
import { BOLO, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-012 Categoria do alimento', () => {
  it('[RF-ALI-ALIMENTO-012] C01 Escolher a categoria', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, category: 'bread-and-bakery' });
    expect(h.food(foodId)?.category).toBe('bread-and-bakery');
    expect((await h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, category: 'pizza-party' })).status).toBeGreaterThanOrEqual(400);
  });

  it('[RF-ALI-ALIMENTO-012] C02 Filtrar a busca', async () => {
    // O filtro é da consulta (query-side/tests/rf-ali-alimento-012.test.ts); aqui, sem categoria o alimento fica sem.
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    expect(h.food(foodId)?.category).toBeNull();
  });
});
