import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-012 Categoria do alimento', () => {
  it('[RF-ALI-ALIMENTO-012] C02 Filtrar a busca', async () => {
    const h = await makeHarness();
    const all = await h.get<{ items: Array<{ name: string }> }>(PEOPLE.marina, 'SearchFoods', { text: 'co' });
    const dairy = await h.get<{ items: Array<{ name: string }> }>(PEOPLE.marina, 'SearchFoods', { text: 'co', category: 'dairy' });
    expect(all.body.items.length).toBeGreaterThan(dairy.body.items.length);
    expect(dairy.body.items.every((i) => i.name.startsWith('Iogurte'))).toBe(true);
  });
});
