import { FAMILY, type makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

export const ARROZ = 'alimento-arroz-branco-cozido';
export const FRANGO = 'alimento-peito-de-frango-grelhado';
export const IOGURTE = 'alimento-iogurte-natural-integral';
export const FEIJAO = 'alimento-feijao-carioca-cozido';

/** "Frango grelhado, arroz e feijão": 4 servings, lunch and dinner. */
export const RECIPE = {
  familyId: FAMILY,
  name: 'Frango grelhado, arroz e feijão',
  servings: 4,
  meals: ['lunch', 'dinner'],
  prepMinutes: 40,
  ingredients: [
    { foodId: FRANGO, measureId: 'gram', quantity: 400 },
    { foodId: ARROZ, measureId: 'medida-escumadeira', quantity: 4 },
    { foodId: FEIJAO, measureId: 'medida-concha', quantity: 2 },
  ],
  instructions: '1. Grelhe o frango. 2. Sirva com o arroz e o feijão.',
} as const;

/** A family food with 100 kcal per 100 g, for the recipe math (RF-ALI-RECEITA-006 C01). */
export const CEM_KCAL = {
  familyId: FAMILY,
  name: 'Creme de leite',
  state: 'solid',
  basis: { kind: 'per100' },
  values: { kcal: 100, proteinG: 2, carbsG: 4, fatG: 8 },
  measures: [{ kind: 'custom', name: 'caixinha', baseAmount: 200 }],
  allergens: ['milk'],
} as const;

export const MOLHO_INGLES = {
  familyId: FAMILY,
  name: 'Molho inglês',
  state: 'liquid',
  basis: { kind: 'per100' },
  values: { kcal: 78, proteinG: 0, carbsG: 19.5, fatG: 0 },
} as const;

export const recipeOf = (h: Harness, recipeId: string) => h.store.records.get(`${FAMILY}#recipe#${recipeId}`)?.data as Record<string, any> | undefined;
