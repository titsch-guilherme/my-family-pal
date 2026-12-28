import { FAMILY, MEMBERS, PEOPLE, type makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

export const TODAY = '2026-12-08';
export const YESTERDAY = '2026-12-07';
export const IOGURTE = 'alimento-iogurte-natural-integral';
export const ARROZ = 'alimento-arroz-branco-cozido';
export const SUCO = 'alimento-suco-de-laranja';

/** Entries of a member's day in the write model. */
export const dayEntries = (h: Harness, memberId: string, date = TODAY) =>
  [...h.store.records.entries()]
    .filter(([key]) => key.startsWith(`${FAMILY}#entry#${memberId}#${date}#`))
    .map(([, r]) => r.data as Record<string, any>);

export const entryById = (h: Harness, entryId: string) =>
  [...h.store.records.values()].find((r) => (r.data as { entryId?: string }).entryId === entryId && (r.data as { kind?: string }).kind !== undefined)?.data as
    | Record<string, any>
    | undefined;

export const logBody = (items: object[], extra: object = {}) => ({ familyId: FAMILY, memberId: MEMBERS.marina, date: TODAY, meal: 'breakfast', items, ...extra });

/** A family food with peanut, for the restriction warnings. */
export const PASTA_AMENDOIM = {
  familyId: FAMILY,
  name: 'Pasta de amendoim',
  state: 'solid',
  basis: { kind: 'per100' },
  values: { kcal: 588, proteinG: 25, carbsG: 20, fatG: 50 },
  measures: [{ kind: 'custom', name: 'colher de sopa', baseAmount: 15 }],
  allergens: ['peanut'],
} as const;

export const targetsOf = (h: Harness, memberId: string) => (h.store.records.get(`${FAMILY}#targets#${memberId}`)?.data as Record<string, any> | undefined)?.targets;
export const historyOf = (h: Harness, memberId: string) =>
  [...h.store.records.entries()].filter(([k]) => k.startsWith(`${FAMILY}#targetsversion#${memberId}#`)).map(([, r]) => r.data as Record<string, any>);
export const restrictionsOf = (h: Harness, memberId: string) => h.store.records.get(`${FAMILY}#restrictions#${memberId}`)?.data as Record<string, any> | undefined;
export const grams = (proteinG: number | null, carbsG: number | null = null, fatG: number | null = null) => ({ proteinG, carbsG, fatG, mode: 'grams' });

const food = (h: Harness, name: string, kcal: number, state = 'solid') =>
  h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name, state, basis: { kind: 'per100' }, values: { kcal, proteinG: 0, carbsG: kcal / 4, fatG: 0 } }).then((r) => r.foodId);

/** 150 mL of coffee, 50 mL of milk and 10 g of sugar: 73 kcal a cup, as in the scenario. */
export const coffeeWithMilk = async (h: Harness) => {
  const [coffee, milk, sugar] = [await food(h, 'Café coado', 2, 'liquid'), await food(h, 'Leite integral', 62, 'liquid'), await food(h, 'Açúcar', 390)];
  const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateCompositeFood', {
    familyId: FAMILY,
    name: 'Café com leite',
    servingName: 'xícara',
    ingredients: [{ foodId: coffee, measureId: 'milliliter', quantity: 150 }, { foodId: milk, measureId: 'milliliter', quantity: 50 }, { foodId: sugar, measureId: 'gram', quantity: 10 }],
  });
  return { foodId, coffee, milk, sugar };
};
