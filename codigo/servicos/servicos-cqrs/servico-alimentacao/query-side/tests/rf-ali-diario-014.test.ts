import { describe, expect, it } from 'vitest';
import { TODAY, entry, grams, kcalTarget, seedEntries, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Diary = { totals: Record<string, number>; targets: Record<string, unknown> | null; remainingKcal: number | null };
const day = { memberId: MEMBERS.marina, date: TODAY };

describe('RF-ALI-DIARIO-014 Resumo do dia', () => {
  it('[RF-ALI-DIARIO-014] C01 Resumo com meta', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    await seedEntries(h.views, entry({ values: { kcal: 620, proteinG: 40, carbsG: 70, fatG: 20 } }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day);
    expect(r.body).toMatchObject({ totals: { kcal: 620, proteinG: 40 }, targets: { kcal: 1800, proteinG: 90, carbsG: 225, fatG: 60 }, remainingKcal: 1180 });
  });

  it('[RF-ALI-DIARIO-014] C03 Acima da meta', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    await seedEntries(h.views, entry({ values: { kcal: 1950, proteinG: 80, carbsG: 200, fatG: 80 } }));
    expect((await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day)).body.remainingKcal).toBe(-150);
  });

  it('[RF-ALI-DIARIO-014] C04 Sem meta', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, null, 2);
    expect((await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day)).body).toMatchObject({ targets: null, remainingKcal: null });
  });

  it('[RF-ALI-DIARIO-014] C05 Resumo compacto ao adicionar', async () => {
    const h = await makeHarness();
    // Meta só de proteína: sem calorias, o resumo mostra os gramas consumidos contra a meta e nenhum restante.
    await seedTargets(h.views, MEMBERS.marina, grams(100, null, null));
    await seedEntries(h.views, entry());
    expect((await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day)).body).toMatchObject({ totals: { proteinG: 2.3 }, targets: { proteinG: 100 }, remainingKcal: null });
  });
});
