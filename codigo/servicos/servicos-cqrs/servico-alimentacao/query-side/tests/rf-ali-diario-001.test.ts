import { describe, expect, it } from 'vitest';
import { TODAY, entry, grams, kcalTarget, seedEntries, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Diary = { entries: Array<Record<string, unknown>>; totals: Record<string, number>; targets: unknown; remainingKcal: number | null; meals: Array<Record<string, unknown>>; estimated: boolean };
const day = { memberId: MEMBERS.marina, date: TODAY };

describe('RF-ALI-DIARIO-001 Ver o diário do dia', () => {
  it('[RF-ALI-DIARIO-001] C01 Dia com registros e meta completa', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, grams(100, 200, 60));
    await seedEntries(h.views, entry({ meal: 'breakfast' }), entry({ meal: 'lunch', recordedAt: `${TODAY}T12:00:00.000Z`, values: { kcal: 400, proteinG: 30, carbsG: 40, fatG: 12 } }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day);
    expect(r.status).toBe(200);
    expect(r.body.entries.map((e) => e.meal)).toEqual(['breakfast', 'lunch']);
    expect(r.body.entries[0]).toMatchObject({ name: 'Arroz branco cozido', quantity: 1, measureName: 'escumadeira', baseAmount: 90, baseUnit: 'g', warnings: [] });
    expect(r.body.totals).toEqual({ kcal: 515.2, proteinG: 32.3, carbsG: 65.2, fatG: 12.2 });
    // Meta em gramas completa: 100×4 + 200×4 + 60×9 = 1.740 kcal.
    expect(r.body.remainingKcal).toBe(1225);
    expect(r.body.meals).toHaveLength(5);
    expect(r.body.estimated).toBe(false);
  });

  it('[RF-ALI-DIARIO-001] C02 Acima da meta', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(800));
    await seedEntries(h.views, entry({ values: { kcal: 900, proteinG: 10, carbsG: 100, fatG: 40 } }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day);
    // A tela mostra "Acima" e "+100 kcal" a partir do restante negativo.
    expect(r.body.remainingKcal).toBe(-100);
  });

  it('[RF-ALI-DIARIO-001] C03 Membro sem meta', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry());
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day);
    expect(r.body).toMatchObject({ targets: null, remainingKcal: null });
    expect(r.body.meals.every((m) => m.range === null && m.status === null)).toBe(true);
  });

  it('[RF-ALI-DIARIO-001] C04 Dia vazio', async () => {
    const h = await makeHarness();
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', day);
    expect(r.body.entries).toEqual([]);
    expect(r.body.totals).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
    expect(r.body.meals.map((m) => [m.meal, m.totalKcal])).toEqual([
      ['breakfast', 0],
      ['lunch', 0],
      ['afternoon_snack', 0],
      ['dinner', 0],
      ['late_snack', 0],
    ]);
  });
});
