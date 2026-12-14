import { describe, expect, it } from 'vitest';
import { TODAY, entry, kcalTarget, seedEntries, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Diary = { meals: Array<{ meal: string; totalKcal: number; status: string | null; range: unknown }>; entries: Array<{ meal: string; warnings: string[] }> };

describe('RF-ALI-DIARIO-016 Detalhe da refeição', () => {
  it('[RF-ALI-DIARIO-016] C01 Refeição abaixo da faixa', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    await seedEntries(h.views, entry({ name: 'Requeijão', values: { kcal: 64, proteinG: 1.5, carbsG: 0.5, fatG: 6 }, nutrients: { sodium: 80 } }), entry({ meal: 'lunch', nutrients: {} }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body.meals[0]).toEqual({ meal: 'breakfast', totalKcal: 64, range: { minKcal: 360, maxKcal: 540 }, status: 'below' });
    expect(r.body.entries.filter((e) => e.meal === 'breakfast')).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-016] C03 Sem meta de calorias', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry());
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body.meals[0]).toMatchObject({ totalKcal: 115.2, range: null, status: null });
  });
});
