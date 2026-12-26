import { describe, expect, it } from 'vitest';
import { ARROZ, dayEntries, logBody } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-DIARIO-015 Adicionar pelo botão principal, escolhendo a refeição', () => {
  // The diary always has its five meals, whatever the menu of the family uses (RN-ALI-DIARIO-002).
  it('[RF-ALI-DIARIO-015] C02 Lanche da noite desligado: o serviço registra em qualquer uma das cinco refeições', async () => {
    const h = await makeHarness();
    const meals = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'];
    for (const meal of meals) await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 80 }], { meal }));
    expect(dayEntries(h, MEMBERS.marina).map((e) => e.meal).sort()).toEqual([...meals].sort());
  });
});
