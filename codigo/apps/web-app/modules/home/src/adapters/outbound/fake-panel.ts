// Panel data of the local build (ADR-0067: never in a published bundle), as in the approved prototype
// (05-design/telas/3-aprovado/inicio/InicioPainel): Tuesday, 8 December 2026; Guilherme (admin), Marina and the dependent
// Lia; Ana was invited and did not come in. Each state of the prototype (`?state=`) is one `PanelState`.
import type { MealSlot, MenuMeal } from '../../domain/meals.ts';
import type { PanelMember } from '../../domain/panel.ts';
import type { HomeHealthSummary, HomeNutritionSummary, MacroToday, MemberHealth, MemberNutrition } from '../../domain/summaries.ts';
import type { SummaryPeriod } from '../../domain/home-gateway.ts';
import { addDays, localDate } from '../../domain/calendar.ts';

const MEALS: readonly MealSlot[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];
const IDS = ['M-GUILHERME', 'M-MARINA', 'M-LIA'] as const;

export const FAKE_MEMBERS: readonly PanelMember[] = [
  { memberId: 'M-GUILHERME', displayName: 'Guilherme', kind: 'adult', status: 'active' },
  { memberId: 'M-MARINA', displayName: 'Marina', kind: 'adult', status: 'active' },
  { memberId: 'M-LIA', displayName: 'Lia', kind: 'dependent', status: 'active' },
  { memberId: 'M-ANA', displayName: 'Ana', kind: 'adult', status: 'pending' },
];

const DISHES: Readonly<Record<string, readonly string[]>> = {
  '2026-12-08': ['Iogurte com granola', 'Frango ao curry com arroz', 'Banana com aveia', 'Salada de grão-de-bico'],
  '2026-12-09': ['Iogurte com granola', 'Escondidinho de abóbora', 'Banana com aveia', 'Sopa de lentilha'],
};

/** Four meals a day, from Monday to Sunday. */
export const FAKE_WEEK_MEALS: readonly MenuMeal[] = Array.from({ length: 7 }, (_, i) => `2026-12-${String(7 + i).padStart(2, '0')}`).flatMap((date) =>
  MEALS.map((meal, i) => ({ date, meal, recipeId: `R-${date}-${meal}`, recipeName: (DISHES[date] ?? DISHES['2026-12-08'])![i]! })),
);

type Today = MemberHealth['today']['state'];
interface PanelState {
  /** Family still being set up: no menu; its guide shows. */
  readonly isNew?: boolean;
  /** The family had menus before, and this week has none: the notice "Gerar cardápio". */
  readonly noMenu?: boolean;
  readonly kcal: readonly [number, number];
  /** Meals logged today by Guilherme, Marina and Lia. */
  readonly logged: readonly [number, number, number];
  readonly today: readonly [Today, Today, Today];
  /** Complete days before today, for Guilherme. */
  readonly run: number;
  /** Days ago each member trained. */
  readonly trained: readonly [readonly number[], readonly number[]];
  readonly goal?: number;
}

const ONGOING: PanelState = { kcal: [1240, 1800], logged: [3, 4, 2], today: ['scheduled', 'done', 'rest'], run: 6, trained: [[1], [0, 1]], goal: 60 };
const NEW: PanelState = { isNew: true, kcal: [0, 0], logged: [0, 0, 0], today: ['no_plan', 'no_plan', 'no_plan'], run: 0, trained: [[], []] };

const STATES: Readonly<Record<string, PanelState>> = {
  vazio: NEW,
  guiaDaMarina: NEW,
  acaoSemConexao: { ...ONGOING, noMenu: true, logged: [3, 3, 2] },
  guiaAlimentacao: { ...NEW, kcal: [320, 0], logged: [1, 0, 0] },
  guiaSaude: { ...NEW, today: ['scheduled', 'no_plan', 'no_plan'] },
  acimaDaMeta: { ...ONGOING, kcal: [2250, 1800], logged: [4, 4, 2] },
  treinoEmAndamento: { ...ONGOING, kcal: [1240, 1500], today: ['in_progress', 'done', 'rest'] },
  feito: { ...ONGOING, kcal: [2050, 1790], logged: [4, 4, 4], today: ['done', 'done', 'rest'], trained: [[0, 1], [0, 1]], goal: 62 },
  sequenciaZerada: { ...ONGOING, kcal: [620, 540], logged: [1, 1, 1], today: ['scheduled', 'scheduled', 'rest'], run: 0, trained: [[1], [1]] },
};
export const panelState = (state: string | null): PanelState => STATES[state ?? ''] ?? ONGOING;

const datesOf = ({ date, from }: SummaryPeriod): string[] => {
  const out: string[] = [];
  for (let d = new Date(`${from}T12:00:00`); localDate(d) <= date; d = addDays(d, 1)) out.push(localDate(d));
  return out;
};
const macro = (consumedG: number, targetG: number | null): MacroToday => ({ consumedG: Math.round(consumedG), targetG });

export function fakeNutritionSummary(period: SummaryPeriod, state: string | null): HomeNutritionSummary {
  const s = panelState(state);
  const target = [state === 'vazio' || state === 'guiaSaude' ? null : 2100, s.isNew ? null : 1800, null] as const;
  const dates = datesOf(period);
  const member = (memberId: string, i: number): MemberNutrition => {
    const targetKcal = target[i] ?? null;
    const consumedKcal = s.kcal[i] ?? 0;
    const share = targetKcal ? consumedKcal / targetKcal : 0;
    const grams = (g: number, tilt: number) => macro(g * share * tilt, targetKcal ? g : null);
    // Monday Guilherme did not finish the day in "sequenciaZerada": two meals of four.
    const past = (ago: number) => (s.isNew ? 0 : i === 0 && ago > s.run ? (state === 'sequenciaZerada' && ago === 1 ? 2 : 0) : i === 0 || ago === 1 ? 4 : 0);
    return {
      memberId,
      today: { consumedKcal, targetKcal, carbs: grams(250, 1.04), protein: grams(140, 0.92), fat: grams(70, 1) },
      days: dates.map((date, at) => {
        const ago = dates.length - 1 - at;
        const count = ago === 0 ? s.logged[i]! : past(ago);
        return { date, plannedMeals: s.isNew || s.noMenu ? [] : MEALS, loggedMeals: MEALS.slice(0, count), mealsComplete: count >= (s.isNew || s.noMenu ? 3 : 4) };
      }),
    };
  };
  return {
    ...period,
    members: IDS.slice(0, state === 'vazio' ? 1 : 3).map(member),
    setup: s.isNew
      ? { adultsWithTargets: 1, adults: 2, recipesReady: 4, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: s.logged[0] > 0 }
      : { adultsWithTargets: 2, adults: 2, recipesReady: 7, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true },
  };
}

export function fakeHealthSummary(period: SummaryPeriod, state: string | null): HomeHealthSummary {
  const s = panelState(state);
  const plans = [
    { workoutId: 'W-TREINO-A', workoutName: 'Treino A — Peito e tríceps', time: '18:00' },
    { workoutId: 'W-TREINO-B', workoutName: 'Treino B — Costas', time: '19:00' },
  ] as const;
  const dates = datesOf(period);
  const member = (memberId: string, i: number): MemberHealth => {
    const now = s.today[i]!;
    const plan = now === 'rest' || now === 'no_plan' ? null : plans[i]!;
    const goal = s.goal === undefined ? null : [{ goalId: 'G-PESO', title: 'Chegar a 80 kg', percentComplete: s.goal }, { goalId: 'G-CORRIDA', title: 'Correr 5 km', percentComplete: 35 }][i] ?? null;
    return {
      memberId,
      today: { state: now, workoutId: plan?.workoutId ?? null, workoutName: plan?.workoutName ?? null, time: plan?.time ?? null, sessionId: now === 'done' || now === 'in_progress' ? `S-${memberId}` : null },
      days: dates.map((date, at) => {
        const ago = dates.length - 1 - at;
        const workoutRequired = ago === 0 && plan !== null;
        return { date, sessions: s.trained[i]?.includes(ago) ? 1 : 0, workoutRequired, workoutComplete: !workoutRequired || now === 'done' };
      }),
      topGoal: goal,
      activeGoals: goal ? 1 : 0,
    };
  };
  const planned = state === 'guiaSaude';
  return {
    ...period,
    members: IDS.slice(0, s.isNew ? 1 : 3).map(member),
    setup: s.isNew ? { workouts: planned ? 1 : 0, hasPlan: planned, everHadGoal: false, hasProgress: false } : { workouts: 2, hasPlan: true, everHadGoal: true, hasProgress: true },
  };
}
