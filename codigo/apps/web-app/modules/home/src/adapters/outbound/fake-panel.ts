// Panel data of the local build (ADR-0067: never in a published bundle), as in the approved prototype
// (05-design/telas/3-aprovado/inicio/InicioPainel): Tuesday, 8 December 2026, 19:30; Guilherme, Marina and the dependent
// Lia. Guilherme still has dinner and Treino A to do; Marina completed the day; Lia logged nothing and rests today.
import type { MealSlot } from '../../domain/meals.ts';
import type { PanelMember } from '../../domain/panel.ts';
import type { HomeHealthSummary, HomeNutritionSummary, MacroToday, MemberHealth } from '../../domain/summaries.ts';
import type { SummaryPeriod } from '../../domain/home-gateway.ts';
import { addDays, localDate } from '../../domain/calendar.ts';

const MEALS: readonly MealSlot[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];

export const FAKE_MEMBERS: readonly PanelMember[] = [
  { memberId: 'M-GUILHERME', displayName: 'Guilherme', kind: 'adult', status: 'active' },
  { memberId: 'M-MARINA', displayName: 'Marina', kind: 'adult', status: 'active' },
  { memberId: 'M-LIA', displayName: 'Lia', kind: 'dependent', status: 'active' },
  { memberId: 'M-ANA', displayName: 'Ana', kind: 'adult', status: 'pending' },
];

const datesOf = ({ date, from }: SummaryPeriod): string[] => {
  const out: string[] = [];
  for (let d = new Date(`${from}T12:00:00`); localDate(d) <= date; d = addDays(d, 1)) out.push(localDate(d));
  return out;
};
const macro = (consumedG: number, targetG: number | null): MacroToday => ({ consumedG, targetG });

export function fakeNutritionSummary(period: SummaryPeriod, isNew: boolean): HomeNutritionSummary {
  const { date, from } = period;
  const loggedToday: Readonly<Record<string, readonly MealSlot[]>> = { 'M-GUILHERME': MEALS.slice(0, 3), 'M-MARINA': MEALS, 'M-LIA': [] };
  const member = (memberId: string, today: HomeNutritionSummary['members'][number]['today'], streak: number) => ({
    memberId,
    today,
    days: datesOf(period).map((day, i, all) => {
      const ago = all.length - 1 - i;
      const loggedMeals = isNew ? [] : ago === 0 ? loggedToday[memberId] ?? [] : ago <= streak ? MEALS : [];
      const plannedMeals = isNew ? [] : MEALS;
      return { date: day, plannedMeals, loggedMeals, mealsComplete: !isNew && loggedMeals.length === MEALS.length };
    }),
  });
  const none = { consumedKcal: 0, targetKcal: null, carbs: macro(0, null), protein: macro(0, null), fat: macro(0, null) };
  const members = isNew
    ? [member('M-GUILHERME', none, 0)]
    : [
        member('M-GUILHERME', { consumedKcal: 1240, targetKcal: 2100, carbs: macro(130, 230), protein: macro(84, 130), fat: macro(42, 70) }, 6),
        member('M-MARINA', { consumedKcal: 1800, targetKcal: 1800, carbs: macro(200, 200), protein: macro(110, 110), fat: macro(60, 60) }, 2),
        member('M-LIA', none, 0),
      ];
  return {
    date,
    from,
    members,
    setup: isNew
      ? { adultsWithTargets: 0, adults: 1, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false }
      : { adultsWithTargets: 2, adults: 2, recipesReady: 7, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true },
  };
}

export function fakeHealthSummary(period: SummaryPeriod, isNew: boolean): HomeHealthSummary {
  const { date, from } = period;
  const workout = { 'M-GUILHERME': 'Treino A — Peito e tríceps', 'M-MARINA': 'Treino B — Costas' } as const;
  const member = (memberId: string, today: MemberHealth['today'], goal: MemberHealth['topGoal'], trained: readonly number[]): MemberHealth => ({
    memberId,
    today,
    days: datesOf(period).map((day, i, all) => {
      const ago = all.length - 1 - i;
      const workoutRequired = ago === 0 && (today.state === 'scheduled' || today.state === 'done');
      return { date: day, sessions: trained.includes(ago) ? 1 : 0, workoutRequired, workoutComplete: !workoutRequired || today.state === 'done' };
    }),
    topGoal: goal,
    activeGoals: goal ? 1 : 0,
  });
  const idle = (state: 'no_plan' | 'rest'): MemberHealth['today'] => ({ state, workoutId: null, workoutName: null, time: null, sessionId: null });
  const members = isNew
    ? [member('M-GUILHERME', idle('no_plan'), null, [])]
    : [
        member('M-GUILHERME', { state: 'scheduled', workoutId: 'W-TREINO-A', workoutName: workout['M-GUILHERME'], time: '18:00', sessionId: null }, { goalId: 'G-PESO', title: 'Chegar a 80 kg', percentComplete: 60 }, [1]),
        member('M-MARINA', { state: 'done', workoutId: 'W-TREINO-B', workoutName: workout['M-MARINA'], time: '07:00', sessionId: 'S-MARINA' }, { goalId: 'G-CORRIDA', title: 'Correr 5 km', percentComplete: 35 }, [0, 1]),
        member('M-LIA', idle('rest'), null, []),
      ];
  return { date, from, members, setup: isNew ? { workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false } : { workouts: 2, hasPlan: true, everHadGoal: true, hasProgress: true } };
}
