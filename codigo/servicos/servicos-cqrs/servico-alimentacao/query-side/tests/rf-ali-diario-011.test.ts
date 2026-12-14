import { describe, expect, it } from 'vitest';
import { TODAY, entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-DIARIO-011 Diário de outro membro (adulto e dependente)', () => {
  it('[RF-ALI-DIARIO-011] C01 Responsável registra para o dependente', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ memberId: MEMBERS.lia, meal: 'lunch', recordedBy: MEMBERS.guilherme }));
    const r = await h.get<{ entries: Array<{ recordedBy: string }> }>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.lia, date: TODAY });
    expect(r.body.entries).toEqual([expect.objectContaining({ recordedBy: MEMBERS.guilherme })]);
  });

  it('[RF-ALI-DIARIO-011] C02 Adulto vê o diário de outro adulto', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry());
    const r = await h.get<{ entries: unknown[] }>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body.entries).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-011] C03 Dependente com conta vê só o próprio', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.lia, 'GetFoodDiary', { memberId: MEMBERS.lia, date: TODAY })).status).toBe(200);
    const other = await h.get(PEOPLE.lia, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(other.status).toBe(403);
    expect(other.body.code).toBe('dependent-own-data-only');
  });

  it('[RF-ALI-DIARIO-011] C04 Outro adulto da família', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.lia, date: TODAY })).status).toBe(200);
    expect((await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.theo, date: TODAY })).status).toBe(200);
    expect((await h.get(PEOPLE.outsider, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY })).status).toBe(403);
  });
});
