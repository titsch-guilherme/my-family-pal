import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const BISCOITO = { familyId: FAMILY, name: 'Biscoito integral', state: 'solid', basis: { kind: 'perServing', servingAmount: 30 }, values: { kcal: 135, proteinG: 3, carbsG: 21, fatG: 4.5 } };

describe('RF-ALI-ALIMENTO-016 Cadastrar alimento com os valores de uma porção do rótulo', () => {
  it('[RF-ALI-ALIMENTO-016] C01 Valores por porção', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BISCOITO, nutrients: { sodium: 90 } });
    const food = h.food(foodId);
    expect(food).toMatchObject({ per100: { kcal: 450, proteinG: 10, carbsG: 70, fatG: 15 }, nutrientsPer100: { sodium: 300 }, measures: [{ kind: 'serving', baseAmount: 30 }] });
    expect(food?.defaultMeasureId).toBe((food?.measures as Array<{ measureId: string }>)[0]?.measureId);
  });

  it('[RF-ALI-ALIMENTO-016] C02 Cadastro numa página', async () => {
    // O serviço recebe o cadastro de uma vez e recusa porção do rótulo ausente.
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.marina, 'CreateFood', { ...BISCOITO, basis: { kind: 'perServing' } });
    expect([400, 422]).toContain(reply.status);
  });

  it('[RF-ALI-ALIMENTO-016] C03 Porção personalizada sem nome', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BISCOITO, basis: { kind: 'perServing', servingAmount: 40 } });
    const measure = (h.food(foodId)?.measures as Array<{ name?: string; baseAmount: number }>)[0];
    expect(measure).toMatchObject({ kind: 'serving', baseAmount: 40 });
    expect(measure?.name).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-016] C01 Valores por porção: uma medida própria, fora da porção do rótulo, pede nome', async () => {
    const h = await makeHarness();
    const sem = await h.send(PEOPLE.marina, 'CreateFood', { ...BISCOITO, measures: [{ kind: 'custom', baseAmount: 30 }] });
    expect(sem.status).toBe(422);
    expect(sem.body.code).toBe('measure-name-required');
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BISCOITO, measures: [{ kind: 'serving', name: '6 biscoitos', baseAmount: 30 }] });
    expect(h.food(foodId)).toMatchObject({ measures: [{ name: '6 biscoitos', baseAmount: 30 }] });
  });
});
