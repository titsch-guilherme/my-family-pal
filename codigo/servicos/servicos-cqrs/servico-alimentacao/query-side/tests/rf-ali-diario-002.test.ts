import { describe, expect, it } from 'vitest';
import { entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-DIARIO-002 Navegar entre os dias', () => {
  it('[RF-ALI-DIARIO-002] C01 Dia anterior pelas setas', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ date: '2026-12-07' }));
    const r = await h.get<{ date: string; entries: unknown[] }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-07' });
    expect(r.body).toMatchObject({ date: '2026-12-07', entries: [expect.anything()] });
  });

  it('[RF-ALI-DIARIO-002] C04 Planejado não conta como consumido', async () => {
    const h = await makeHarness();
    // Um registro num dia futuro (não deveria existir) nunca conta: o futuro só mostra o planejado.
    await seedEntries(h.views, entry({ date: '2026-12-12' }));
    const r = await h.get<{ entries: unknown[]; totals: { kcal: number }; estimated: boolean; plannedMeals: unknown[] }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-12' });
    expect(r.body).toMatchObject({ entries: [], totals: { kcal: 0 }, estimated: true });
  });

  it('[RF-ALI-DIARIO-002] C05 Dia futuro sem cardápio', async () => {
    const h = await makeHarness();
    const r = await h.get<{ plannedMeals: unknown[]; estimated: boolean }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-14' });
    expect(r.body).toMatchObject({ plannedMeals: [], estimated: true });
    const bad = await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-02-30' });
    expect([400, 422]).toContain(bad.status);
  });
});
