import { describe, expect, it } from 'vitest';
import { TODAY, entry, grams, kcalTarget, seedEntries, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Meals = { meals: Array<{ meal: string; totalKcal: number; range: { minKcal: number; maxKcal: number } | null; status: string | null }> };

describe('RF-ALI-DIARIO-013 Faixa recomendada por refeição', () => {
  it('[RF-ALI-DIARIO-013] C01 Faixa no jantar', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    await seedEntries(h.views, entry({ meal: 'dinner', values: { kcal: 500, proteinG: 30, carbsG: 50, fatG: 15 } }));
    const r = await h.get<Meals>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    // Jantar: 30% ± 5 de 1.800 = 450 a 630 kcal (sem lanche da noite).
    expect(r.body.meals.find((m) => m.meal === 'dinner')).toEqual({ meal: 'dinner', totalKcal: 500, range: { minKcal: 450, maxKcal: 630 }, status: 'within' });
    expect(r.body.meals.find((m) => m.meal === 'breakfast')).toMatchObject({ range: { minKcal: 360, maxKcal: 540 } });
  });

  it('[RF-ALI-DIARIO-013] C02 Lanche da noite desligado', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    const r = await h.get<Meals>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body.meals.find((m) => m.meal === 'late_snack')).toMatchObject({ range: null, status: null });
  });

  it('[RF-ALI-DIARIO-013] C03 Sem meta de calorias', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.lia, grams(30, null, null));
    const r = await h.get<Meals>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.lia, date: TODAY });
    expect(r.body.meals.every((m) => m.range === null && m.status === null)).toBe(true);
  });
});
