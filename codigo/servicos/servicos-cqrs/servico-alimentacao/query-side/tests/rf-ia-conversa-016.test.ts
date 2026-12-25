// What the cards of the assistant read of a day and of a week with nothing in them.
import { describe, expect, it } from 'vitest';
import { TODAY } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IA-CONVERSA-016 Cartões de visualização', () => {
  it('[RF-IA-CONVERSA-016] C07 Sem dados', async () => {
    const h = await makeHarness();
    const day = await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(day).toMatchObject({ status: 200, body: { entries: [], totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }, targets: null, remainingKcal: null } });
    expect(await h.get(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: '2026-12-07' })).toMatchObject({ status: 200, body: { menu: null } });
  });
});
