import { describe, expect, it } from 'vitest';
import type { Targets } from '../src/domain/member-data.ts';
import { coverageOf, coverageWarnings, type MenuMeal } from '../src/domain/menu.ts';
import { MEMBERS } from './helpers.ts';
import { WEEK } from './menu-helpers.ts';

const targets = (t: Partial<Targets>): Targets => ({ kcal: null, proteinG: null, carbsG: null, fatG: null, mode: 'grams', percent: null, origin: 'manual', ...t });
const meal = (date: string, m: MenuMeal['meal'], proteinG: number, servings: number, memberId: string = MEMBERS.marina): MenuMeal => ({
  date,
  meal: m,
  recipe: { recipeId: `R-${m}`, name: m, perServing: { kcal: proteinG * 4, proteinG, carbsG: 0, fatG: 0 }, nutrientsPerServing: {}, allergens: [], notForDiets: [] },
  servings: [{ memberId, servings, manual: false }],
});

describe('RF-ALI-CARDAPIO-003 Ver a cobertura das metas por membro e por dia', () => {
  it('[RF-ALI-CARDAPIO-003] C01 Cobertura do dia', () => {
    // Marina: 120 g of protein; her servings add up to 118 g on Wednesday -> 98%, met (90% to 110%).
    const meals = [meal('2026-12-09', 'breakfast', 20, 1), meal('2026-12-09', 'lunch', 40, 1.5), meal('2026-12-09', 'dinner', 38, 1)];
    const coverage = coverageOf(meals, [{ memberId: MEMBERS.marina, targets: targets({ proteinG: 120 }) }], WEEK);
    const wednesday = coverage.find((c) => c.date === '2026-12-09')!;
    expect(wednesday.percent.protein).toBe(98);
    expect(coverageWarnings(coverage, meals)).toEqual([]);
    // 70% is outside the range and becomes a warning (RN-ALI-CARDAPIO-007).
    const low = [meal('2026-12-09', 'lunch', 84, 1)];
    expect(coverageWarnings(coverageOf(low, [{ memberId: MEMBERS.marina, targets: targets({ proteinG: 120 }) }], WEEK), low)).toEqual([`coverage:${MEMBERS.marina}:2026-12-09:protein:70`]);
  });

  it('[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem', () => {
    // The coverage carries only %: the grams of the target stay in the member's own target record (PQ-028 lets adults see them there).
    const coverage = coverageOf([meal('2026-12-09', 'lunch', 60, 1)], [{ memberId: MEMBERS.marina, targets: targets({ proteinG: 120, carbsG: 200, fatG: 60 }) }], WEEK);
    expect(Object.keys(coverage[0]!.percent).sort()).toEqual(['carbs', 'fat', 'kcal', 'protein']);
    expect(coverage.find((c) => c.date === '2026-12-09')!.percent).toMatchObject({ protein: 50, carbs: 0, fat: 0 });
  });

  it('[RF-ALI-CARDAPIO-003] C03 Membro sem meta', () => {
    const coverage = coverageOf([meal('2026-12-09', 'lunch', 60, 1, MEMBERS.lia)], [{ memberId: MEMBERS.lia, targets: null }], WEEK);
    expect(coverage).toEqual([]);
  });
});
