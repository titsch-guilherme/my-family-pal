// Lia's own Home of the local build (ADR-0067: never in a published bundle), as in the approved prototype
// (05-design/telas/3-aprovado/identidade-e-familia/InicioDependente): Tuesday, 8 December 2026.
import type { WeekMenu } from '../../domain/meals.ts';
import type { OwnGoal, OwnPlan, OwnTargets } from '../../domain/own-home.ts';

export const DEPENDENT_STATES: readonly string[] = ['dependente', 'dependenteVazio', 'dependenteCarregando', 'dependenteErro'];

export const FAKE_OWN_TARGETS: OwnTargets = {
  targets: { kcal: 1900, carbsG: 240, proteinG: 95, fatG: 62 },
  history: [{ changedBy: 'M-GUILHERME', changedAt: '2026-12-05T15:00:00Z' }],
};
export const FAKE_OWN_GOALS: readonly OwnGoal[] = [{ goalId: 'G-RESISTENCIA', title: 'ganhar resistência' }];
export const FAKE_OWN_PLAN: OwnPlan = {
  active: { planId: 'P-NATACAO', name: 'Natação', model: 'weekly', days: [{ weekday: 'wed', workoutId: 'W-NATACAO', time: null }] },
  next: { workoutId: 'W-NATACAO', workoutName: 'Natação' },
};
export const FAKE_OWN_MENU: WeekMenu = {
  menuId: 'MENU-2026-12-07',
  weekStart: '2026-12-07',
  status: 'approved',
  meals: [
    { date: '2026-12-08', meal: 'lunch', recipeId: 'R-FRANGO', recipeName: 'Arroz, feijão, frango grelhado e salada' },
    { date: '2026-12-08', meal: 'dinner', recipeId: 'R-OMELETE', recipeName: 'Omelete de legumes' },
  ],
};
