import { FAMILY, MEMBERS, type makeHarness } from './helpers.ts';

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
