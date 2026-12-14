import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

type Page = { items: Array<{ name: string; meals: string[]; perServing: Record<string, number>; prepMinutes?: number; servings: number }>; nextCursor: string | null };

const six = () => [
  recipe({ name: 'Panqueca de banana e aveia', meals: ['breakfast', 'afternoon_snack', 'late_snack'], perServing: { kcal: 420, proteinG: 28, carbsG: 32, fatG: 20 }, servings: 3, prepMinutes: 20 }),
  recipe({ name: 'Omelete de legumes', meals: ['breakfast'] }),
  recipe({ name: 'Frango ao curry com arroz' }),
  recipe({ name: 'Feijoada', servings: 8 }),
  recipe({ name: 'Salada de grão-de-bico', meals: ['lunch'] }),
  recipe({ name: 'Strogonoff leve de frango' }),
];

describe('RF-ALI-RECEITA-001 Listar e buscar receitas da família', () => {
  it('[RF-ALI-RECEITA-001] C01 Lista com filtro', async () => {
    const h = await makeHarness();
    await seedRecipes(h.views, ...six());
    const all = await h.get<Page>(PEOPLE.lia, 'SearchRecipes', {});
    expect(all.body.items).toHaveLength(6);
    const breakfast = await h.get<Page>(PEOPLE.marina, 'SearchRecipes', { meal: 'breakfast' });
    expect(breakfast.body.items.map((r) => r.name)).toEqual(['Omelete de legumes', 'Panqueca de banana e aveia']);
    expect(breakfast.body.items[1]).toMatchObject({ meals: ['breakfast', 'afternoon_snack', 'late_snack'], prepMinutes: 20, servings: 3, perServing: { kcal: 420, proteinG: 28, carbsG: 32, fatG: 20 } });
  });

  it('[RF-ALI-RECEITA-001] C02 Busca por nome', async () => {
    const h = await makeHarness();
    await seedRecipes(h.views, ...six(), recipe({ name: 'FRANGO À parmegiana' }));
    const reply = await h.get<Page>(PEOPLE.marina, 'SearchRecipes', { text: 'frangó' });
    expect(reply.body.items.map((r) => r.name)).toEqual(['FRANGO À parmegiana', 'Frango ao curry com arroz', 'Strogonoff leve de frango']);
  });

  it('[RF-ALI-RECEITA-001] C03 Catálogo vazio', async () => {
    const h = await makeHarness();
    expect((await h.get<Page>(PEOPLE.marina, 'SearchRecipes', {})).body).toEqual({ items: [], nextCursor: null });
    expect((await h.get(PEOPLE.outsider, 'SearchRecipes', {})).status).toBe(403);
  });
});
