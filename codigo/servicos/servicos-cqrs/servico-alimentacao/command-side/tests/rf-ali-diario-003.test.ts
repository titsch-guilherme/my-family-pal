import { describe, expect, it } from 'vitest';
import { ARROZ, IOGURTE, PASTA_AMENDOIM, TODAY, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-DIARIO-003 Registrar alimento no diário', () => {
  it('[RF-ALI-DIARIO-003] C01 Registro com a medida do alimento', async () => {
    const h = await makeHarness();
    const r = await h.ok<{ entryIds: string[]; warnings: string[] }>(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'medida-escumadeira', quantity: 2 }]));
    expect(r.entryIds).toHaveLength(1);
    expect(r.warnings).toEqual([]);
    // 2 escumadeiras de 90 g de arroz a 128 kcal/100 g = 230,4 kcal, copiados no registro (RN-ALI-DIARIO-001).
    expect(dayEntries(h, MEMBERS.marina)).toEqual([
      expect.objectContaining({ meal: 'breakfast', kind: 'food', name: 'Arroz branco cozido', quantity: 2, measureName: 'escumadeira', baseAmount: 180, baseUnit: 'g', values: { kcal: 230.4, proteinG: 4.5, carbsG: 50.4, fatG: 0.4 }, recordedBy: MEMBERS.marina }),
    ]);
    expect(h.eventTypes()).toEqual(['DiaryEntriesLogged']);
    expect(h.store.outbox[0]).toMatchObject({ data: { memberId: MEMBERS.marina, date: TODAY, meal: 'breakfast', entryIds: r.entryIds } });
  });

  it('[RF-ALI-DIARIO-003] C02 Trocar a medida', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 80 }]));
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ measureName: 'gram', baseAmount: 80, values: { kcal: 102.4 } });
  });

  it('[RF-ALI-DIARIO-003] C03 Escolher outra refeição', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: IOGURTE }], { meal: 'afternoon_snack' }));
    // Sem medida nem quantidade: 1 da medida padrão do alimento (pote de 170 g).
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ meal: 'afternoon_snack', quantity: 1, measureId: 'medida-pote', baseAmount: 170 });
    const bad = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: IOGURTE }], { meal: 'supper' }));
    expect(bad.status).toBe(400);
  });

  it('[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', PASTA_AMENDOIM);
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId, quantity: 1 }]));
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ sourceId: foodId, measureName: 'colher de sopa', values: { kcal: 88.2 } });
    const unknown = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: 'alimento-que-nao-existe' }]));
    expect(unknown.status).toBe(404);
    expect(unknown.body.code).toBe('food-not-found');
  });

  it('[RF-ALI-DIARIO-003] C05 Quantidade inválida', async () => {
    const h = await makeHarness();
    for (const quantity of [0, -1, 10000]) {
      const r = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity }]));
      expect([400, 422]).toContain(r.status);
    }
    const tooBig = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 9999.5 }]));
    expect(tooBig.body.code).toBe('invalid-quantity');
    const wrongMeasure = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'milliliter', quantity: 1 }]));
    expect(wrongMeasure.body.code).toBe('invalid-measure');
    expect(dayEntries(h, MEMBERS.marina)).toEqual([]);
  });

  it('[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.lia, diet: null, restrictions: ['allergy-peanut', 'lactose-intolerance'] });
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'CreateFood', PASTA_AMENDOIM);
    const r = await h.ok<{ entryIds: string[]; warnings: string[] }>(
      PEOPLE.guilherme,
      'LogFood',
      logBody([{ kind: 'food', foodId }, { kind: 'food', foodId: IOGURTE }, { kind: 'food', foodId: ARROZ }], { memberId: MEMBERS.lia }),
    );
    // O aviso nunca bloqueia (RN-ALI-DIARIO-012): os três itens entram.
    expect(r.warnings).toEqual(['allergen:peanut', 'allergen:milk']);
    expect(dayEntries(h, MEMBERS.lia)).toHaveLength(3);
    expect(dayEntries(h, MEMBERS.lia)[0]).toMatchObject({ recordedBy: MEMBERS.guilherme });
  });
});
