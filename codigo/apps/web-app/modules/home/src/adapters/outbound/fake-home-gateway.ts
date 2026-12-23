// Fake of the local build (ADR-0067: never in a published bundle). Canonical sample data of the prototype
// (05-design/telas/3-aprovado/inicio/Inicio): Tuesday, 8 December 2026; Guilherme is admin; Ana's invite expired; the
// menu of the week is a draft with lunch and dinner on Tuesday; the plan has "Treino A — Peito e tríceps" on Wednesday
// at 18:00. `variant` seeds a prototype state (`?state=`), as the other modules' fakes do.

import type { HomeGateway } from '../../domain/home-gateway.ts';
import type { MenuMeal, WeekMenu } from '../../domain/meals.ts';
import { FAKE_MEMBERS, fakeHealthSummary, fakeNutritionSummary } from './fake-panel.ts';

const delay = <T>(value: T, ms: number) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
const never = <T>() => new Promise<T>(() => undefined);

const NEW_FAMILY = ['familiaNova', 'passoFeito', 'treinoFeito', 'acaoSemConexao'];

/** Device time of each prototype state (the clock runs from there). */
export const PROTOTYPE_TIME: Readonly<Record<string, readonly [number, number]>> = {
  familiaNova: [9, 0],
  passoFeito: [9, 0],
  treinoFeito: [9, 0],
  acaoSemConexao: [9, 0],
  nadaPendente: [12, 30],
  lancheDaNoite: [23, 0],
};

/** Home shortcuts the member chose in a prototype state. */
export const PROTOTYPE_SHORTCUTS: Readonly<Record<string, readonly string[]>> = { comAtalhos: ['nutrition/recipes', 'health/measurements'] };

export function createFakeHomeGateway(latency = 150, variant: string | null = null): HomeGateway {
  const isNew = variant !== null && NEW_FAMILY.includes(variant);
  const days = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((weekday) => ({
    weekday,
    workoutId: weekday === 'wed' ? 'W-TREINO-A' : null,
    time: weekday === 'wed' ? '18:00' : null,
  }));
  const meals: MenuMeal[] =
    variant === 'lancheDaNoite'
      ? [{ date: '2026-12-08', meal: 'late_snack', recipeId: 'R-IOGURTE', recipeName: 'Iogurte com granola' }]
      : [
          { date: '2026-12-08', meal: 'lunch', recipeId: 'R-CURRY', recipeName: 'Frango ao curry com arroz' },
          { date: '2026-12-08', meal: 'dinner', recipeId: 'R-GRAO', recipeName: 'Salada de grão-de-bico' },
        ];
  const menu: WeekMenu | null = isNew ? null : { menuId: 'MENU-2026-12-07', weekStart: '2026-12-07', status: variant === 'nadaPendente' ? 'approved' : 'draft', meals };
  const inviteFailed = !isNew && !['avisoDispensado', 'nadaPendente', 'lancheDaNoite'].includes(variant ?? '');
  return {
    myContext: () =>
      variant === 'carregando'
        ? never()
        : delay({ userId: 'U-GUILHERME', displayName: 'Guilherme', family: { familyId: 'F-SILVA', memberId: 'M-GUILHERME', kind: 'adult' as const, role: 'admin' as const } }, latency),
    failedInvites: () => delay(inviteFailed ? [{ inviteId: 'I-ANA', invitedName: 'Ana', targetMemberId: 'M-ANA' }] : [], latency),
    weekMenu: (_familyId, weekStart) => delay(weekStart === '2026-12-07' ? menu : null, latency),
    workoutPlan: () =>
      variant === 'erroTreino'
        ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable')))
        : delay(isNew ? { active: null, next: null } : { active: { model: 'weekly' as const, days }, next: { weekday: 'wed', workoutId: 'W-TREINO-A', workoutName: 'Treino A — Peito e tríceps' } }, latency),
    members: () => delay(isNew ? FAKE_MEMBERS.slice(0, 1) : [...FAKE_MEMBERS], latency),
    nutritionSummary: (_familyId, period) => delay(fakeNutritionSummary(period, isNew), latency),
    healthSummary: (_familyId, period) =>
      variant === 'erroTreino' ? delay(null, latency).then(() => Promise.reject(new Error('health service unavailable'))) : delay(fakeHealthSummary(period, isNew), latency),
    otherMembers: () => delay(isNew ? 0 : 3, latency),
    recipes: () => delay(isNew && variant !== 'passoFeito' ? 0 : 12, latency),
    ownWorkouts: () => delay(isNew ? (variant === 'treinoFeito' ? 1 : 0) : 2, latency),
    ownConversations: () => delay(isNew ? 0 : 1, latency),
  };
}
