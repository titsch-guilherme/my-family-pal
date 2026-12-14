import { describe, expect, it } from 'vitest';
import { ARROZ, IOGURTE, TODAY, YESTERDAY, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const copy = { familyId: FAMILY, memberId: MEMBERS.marina, fromDate: YESTERDAY, fromMeal: 'breakfast', toDate: TODAY, toMeal: 'breakfast' };

describe('RF-ALI-DIARIO-010 Copiar uma refeição de outro dia', () => {
  it('[RF-ALI-DIARIO-010] C01 Copiar o café da manhã de ontem', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: IOGURTE }, { kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 120 }], { date: YESTERDAY }));
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.marina, 'CopyDiaryMeal', copy);
    expect(entryIds).toHaveLength(2);
    expect(dayEntries(h, MEMBERS.marina).map((e) => [e.name, e.quantity, e.values.kcal])).toEqual([
      ['Iogurte natural integral', 1, 103.7],
      ['Arroz branco cozido', 120, 153.6],
    ]);
    expect(dayEntries(h, MEMBERS.marina, YESTERDAY)).toHaveLength(2);
  });

  it('[RF-ALI-DIARIO-010] C02 Refeição de destino já tem itens', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: IOGURTE }], { date: YESTERDAY }));
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ }]));
    await h.ok(PEOPLE.marina, 'CopyDiaryMeal', copy);
    expect(dayEntries(h, MEMBERS.marina)).toHaveLength(2);
    const empty = await h.send(PEOPLE.marina, 'CopyDiaryMeal', { ...copy, fromMeal: 'dinner' });
    expect(empty.body.code).toBe('nothing-to-copy');
  });
});
