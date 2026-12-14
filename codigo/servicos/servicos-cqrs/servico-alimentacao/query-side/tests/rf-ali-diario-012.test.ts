import { describe, expect, it } from 'vitest';
import { TODAY, entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Diary = { nutrients: Record<string, number>; partialNutrients: string[] };

describe('RF-ALI-DIARIO-012 Nutrientes do dia', () => {
  it('[RF-ALI-DIARIO-012] C01 Nutrientes somados', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ nutrients: { fiber: 2.5, sodium: 100 } }), entry({ nutrients: { fiber: 1.25, sodium: 50.5 } }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body).toMatchObject({ nutrients: { fiber: 3.75, sodium: 150.5 }, partialNutrients: [] });
  });

  it('[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ nutrients: { fiber: 2, sodium: 100 } }), entry({ nutrients: { fiber: 1 } }));
    const r = await h.get<Diary>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: TODAY });
    expect(r.body).toMatchObject({ nutrients: { fiber: 3, sodium: 100 }, partialNutrients: ['sodium'] });
  });
});
