import { describe, expect, it } from 'vitest';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

type Page = { items: Array<{ name: string; source: string; verified: boolean }> };

describe('RF-ALI-ALIMENTO-015 Selo de alimento verificado', () => {
  it('[RF-ALI-ALIMENTO-015] C01 Item curado do catálogo base', async () => {
    const h = await makeHarness();
    const { body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'suco' });
    expect(body.items).toMatchObject([{ name: 'Suco de laranja', source: 'base', verified: false }]);
    expect((await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'frango' })).body.items[0]).toMatchObject({ verified: true });
  });

  it('[RF-ALI-ALIMENTO-015] C02 Alimento da família', async () => {
    const h = await makeHarness([familyFood()]);
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: familyFood().foodId })).body).toMatchObject({ source: 'family', verified: false });
  });
});
