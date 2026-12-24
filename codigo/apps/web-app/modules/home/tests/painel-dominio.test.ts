// Unit cases of the Home panel (07-inicio, painel-da-familia): rules of each widget, without the screen.
import { describe, expect, it } from 'vitest';
import type { MealSlot, WeekMenu } from '../src/domain/meals.ts';
import { bestStreak, celebratesNow, todayOf, dayProgress, diaryDone, diaryIsEmpty, diaryRings, earlierRun, energyToday, familyWeek, goalWidget, menuWeek, panelMembers, panelOrder, streakOf, todayMenu, todayWorkouts, trainingWeek, type PanelMember } from '../src/domain/panel.ts';
import { summaryPeriod, type HomeHealthSummary, type HomeNutritionSummary, type MemberHealth } from '../src/domain/summaries.ts';

// Tuesday, 8 December 2026, 19:30.
const now = new Date(2026, 11, 8, 19, 30);
const TODAY = '2026-12-08';
const ALL: readonly MealSlot[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];
const day = (ago: number) => `2026-12-${String(8 - ago).padStart(2, '0')}`;

const person = (memberId: string, kind: PanelMember['kind'] = 'adult', status: PanelMember['status'] = 'active'): PanelMember => ({ memberId, displayName: memberId, kind, status });
const guilherme = person('guilherme');
const marina = person('marina');
const lia = person('lia', 'dependent');
const family = [guilherme, marina, lia];

interface Food {
  readonly kcal?: number;
  readonly target?: number | null;
  /** Meals logged by days ago. */
  readonly logged?: Readonly<Record<number, readonly MealSlot[]>>;
  readonly planned?: readonly MealSlot[];
}
const nutrition = (members: Readonly<Record<string, Food>>, span = 8): HomeNutritionSummary => ({
  date: TODAY,
  from: day(span - 1),
  members: Object.entries(members).map(([memberId, f]) => ({
    memberId,
    today: { consumedKcal: f.kcal ?? 0, targetKcal: f.target ?? null, carbs: { consumedG: 0, targetG: null }, protein: { consumedG: 0, targetG: null }, fat: { consumedG: 0, targetG: null } },
    days: Array.from({ length: span }, (_, i) => span - 1 - i).map((ago) => {
      const plannedMeals = f.planned ?? ALL;
      const loggedMeals = f.logged?.[ago] ?? [];
      return { date: day(ago), plannedMeals, loggedMeals, mealsComplete: plannedMeals.length ? plannedMeals.every((m) => loggedMeals.includes(m)) : loggedMeals.length >= 3 };
    }),
  })),
  setup: { adultsWithTargets: 0, adults: 2, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false },
});

interface Training {
  readonly state?: MemberHealth['today']['state'];
  readonly time?: string | null;
  readonly workoutName?: string | null;
  /** Days ago that asked for a workout, and whether it was done. */
  readonly asked?: Readonly<Record<number, boolean>>;
  readonly sessions?: Readonly<Record<number, number>>;
  readonly goal?: readonly [string, number];
  readonly goals?: number;
}
const health = (members: Readonly<Record<string, Training>>, span = 8): HomeHealthSummary => ({
  date: TODAY,
  from: day(span - 1),
  members: Object.entries(members).map(([memberId, m]) => ({
    memberId,
    today: { state: m.state ?? 'no_plan', workoutId: m.workoutName ? 'W' : null, workoutName: m.workoutName ?? null, time: m.time ?? null, sessionId: m.state === 'in_progress' ? 'S' : null },
    days: Array.from({ length: span }, (_, i) => span - 1 - i).map((ago) => ({ date: day(ago), sessions: m.sessions?.[ago] ?? 0, workoutRequired: m.asked?.[ago] !== undefined, workoutComplete: m.asked?.[ago] ?? true })),
    topGoal: m.goal ? { goalId: 'G', title: m.goal[0], percentComplete: m.goal[1] } : null,
    activeGoals: m.goals ?? (m.goal ? 1 : 0),
  })),
  setup: { workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false },
});

const progress = (food: Food, training?: Training) =>
  dayProgress(TODAY, nutrition({ guilherme: food }).members[0], training ? health({ guilherme: training }).members[0] : undefined);
const completeFor = (days: readonly number[]): Food => ({ logged: Object.fromEntries(days.map((d) => [d, ALL])) });
const streak = (food: Food, training: Training = {}) => streakOf('guilherme', nutrition({ guilherme: food }), health({ guilherme: training }));

describe('RF-INI-PAINEL-002 Widget Diário da família', () => {
  it('[RF-INI-PAINEL-002] C01 Um anel por membro', () => {
    const rings = diaryRings(family, nutrition({ guilherme: { kcal: 1240, target: 2100 }, marina: { kcal: 1800, target: 1800 }, lia: {} }), health({}));
    expect(rings.map((r) => [r.member.memberId, Math.round(r.progress * 100)])).toEqual([['guilherme', 59], ['marina', 100], ['lia', 0]]);
    // Above the target the ring stays full and the number keeps the value.
    const above = diaryRings([guilherme], nutrition({ guilherme: { kcal: 2250, target: 2100 } }), health({}))[0]!;
    expect([above.progress, above.consumedKcal]).toEqual([1, 2250]);
    // What reads "1.800 de 1.800" has reached the target, whatever the fraction the recipes left (DIV-378).
    const reached = (kcal: number) => diaryRings([marina], nutrition({ marina: { kcal, target: 1800 } }), health({}))[0]!.progress;
    expect(reached(1799.6)).toBe(1);
    expect(reached(1799.4)).toBeLessThan(1);
  });
  it('[RF-INI-PAINEL-002] C02 Membro sem meta', () => {
    const withMenu = diaryRings([lia], nutrition({ lia: { logged: { 0: ['breakfast', 'lunch'] }, planned: ['breakfast', 'lunch', 'dinner'] } }), health({}))[0]!;
    expect([withMenu.loggedMeals, withMenu.targetKcal]).toEqual([2, null]);
    expect(withMenu.progress).toBeCloseTo(2 / 3);
    expect(diaryRings([lia], nutrition({ lia: { logged: { 0: ['breakfast', 'lunch'] }, planned: [] } }), health({}))[0]!.progress).toBe(0.5);
  });
});

const menu = (meals: readonly (readonly [string, MealSlot, string])[], status: WeekMenu['status'] = 'approved', weekStart = '2026-12-07'): WeekMenu => ({
  menuId: weekStart, weekStart, status, meals: meals.map(([date, meal, recipeName]) => ({ date, meal, recipeId: recipeName, recipeName })),
});
const tuesday = [[TODAY, 'dinner', 'Salada de grão-de-bico'], [TODAY, 'breakfast', 'Tapioca'], [TODAY, 'lunch', 'Frango ao curry'], [TODAY, 'afternoon_snack', 'Iogurte']] as const;

describe('RF-INI-PAINEL-003 Widget Cardápio de hoje', () => {
  it('[RF-INI-PAINEL-003] C01 Próxima refeição em destaque', () => {
    expect(todayMenu([menu(tuesday)], now)?.meals.map((m) => [m.meal, m.state])).toEqual([['breakfast', 'past'], ['lunch', 'past'], ['afternoon_snack', 'past'], ['dinner', 'next']]);
    expect(todayMenu([menu(tuesday)], new Date(2026, 11, 8, 12))?.meals.map((m) => m.state)).toEqual(['past', 'next', 'later', 'later']);
    // Before 4:00 the window is still the previous evening's: nothing of today has passed.
    expect(todayMenu([menu(tuesday)], new Date(2026, 11, 8, 2))?.meals.map((m) => m.state)).toEqual(['next', 'later', 'later', 'later']);
  });
  it('[RF-INI-PAINEL-003] C01 depois da última refeição do dia, a próxima é a de amanhã', () => {
    const late = todayMenu([menu([...tuesday, ['2026-12-09', 'breakfast', 'Panqueca']])], new Date(2026, 11, 8, 23));
    expect(late?.meals.every((m) => m.state === 'past')).toBe(true);
    expect([late?.next?.meal.recipeName, late?.next?.tomorrow]).toEqual(['Panqueca', true]);
  });
  it('[RF-INI-PAINEL-003] C02 Cardápio em rascunho', () => {
    expect(todayMenu([menu(tuesday, 'draft')], now)?.draft).toBe(true);
    expect(todayMenu([menu(tuesday)], now)?.draft).toBe(false);
  });
  it('[RF-INI-PAINEL-003] C03 Semana sem cardápio', () => {
    expect(todayMenu([null], now)).toBeNull();
    // Next week's menu does not fill this week.
    expect(todayMenu([null, menu([], 'approved', '2026-12-14')], now)).toBeNull();
  });
});

describe('RF-INI-PAINEL-004 Widget Treino de hoje', () => {
  const rows = (h: HomeHealthSummary) => todayWorkouts(family, h, 'guilherme')?.rows.map((r) => [r.member.memberId, r.state, r.time]);
  it('[RF-INI-PAINEL-004] C01 Treino do dia por membro', () => {
    const h = health({ guilherme: { state: 'scheduled', time: '18:00', workoutName: 'Treino A' }, marina: { state: 'done', time: '07:00', workoutName: 'Treino B' }, lia: { state: 'rest' } });
    expect(rows(h)).toEqual([['guilherme', 'scheduled', '18:00'], ['marina', 'done', '07:00'], ['lia', 'rest', null]]);
    expect(todayWorkouts(family, h, 'guilherme')).toMatchObject({ done: 1, total: 2, inProgress: null });
  });
  it('[RF-INI-PAINEL-004] C02 Treino em andamento', () => {
    expect(todayWorkouts(family, health({ guilherme: { state: 'in_progress', workoutName: 'Treino A' } }), 'guilherme')?.inProgress).toEqual({ workoutId: 'W', sessionId: 'S' });
    // "Voltar ao treino" is only for one's own session.
    expect(todayWorkouts(family, health({ marina: { state: 'in_progress', workoutName: 'Treino B' } }), 'guilherme')?.inProgress).toBeNull();
  });
  it('[RF-INI-PAINEL-004] C03 Ninguém tem plano', () => {
    expect(todayWorkouts(family, health({ guilherme: {}, marina: {} }), 'guilherme')).toBeNull();
    expect(rows(health({ guilherme: {}, marina: { state: 'rest' } }))).toEqual([['marina', 'rest', null]]);
  });
  it('[RF-INI-PAINEL-004] C04 Plano por estrutura no dia do treino', () => {
    expect(rows(health({ guilherme: { state: 'scheduled', workoutName: 'Treino B' } }))).toEqual([['guilherme', 'scheduled', null]]);
  });
  it('[RF-INI-PAINEL-004] C05 Plano por estrutura no dia de folga', () => {
    expect(todayWorkouts(family, health({ guilherme: { state: 'rest' } }), 'guilherme')).toMatchObject({ done: 0, total: 0 });
  });
  it('[RF-INI-PAINEL-004] C06 Treino de outro membro em andamento no celular dele', () => {
    expect(rows(health({ marina: { state: 'scheduled', time: '18:00', workoutName: 'Treino B' } }))).toEqual([['marina', 'scheduled', '18:00']]);
  });
});

describe('RF-INI-PAINEL-005 Widget Semana de treinos', () => {
  it('[RF-INI-PAINEL-005] C01 Pontos da semana', () => {
    // The sessions of last week (2 days ago is Sunday) do not count.
    const week = trainingWeek(family, health({ guilherme: { sessions: { 1: 1, 2: 1 } }, marina: { sessions: { 0: 1, 1: 1 } } }), now);
    expect(week.total).toBe(3);
    expect(week.days.map((d) => d.members.map((m) => m.memberId))).toEqual([['guilherme', 'marina'], ['marina'], [], [], [], [], []]);
    expect([week.days[0]?.date, week.days[6]?.date]).toEqual(['2026-12-07', '2026-12-13']);
  });
  it('[RF-INI-PAINEL-005] C03 Semana sem treinos', () => {
    const week = trainingWeek(family, health({ guilherme: {} }), now);
    expect([week.total, week.days.length, week.days.some((d) => d.members.length)]).toEqual([0, 7, false]);
  });
});

describe('RF-INI-PAINEL-006 Widget Objetivos', () => {
  it('[RF-INI-PAINEL-006] C01 Andamento do objetivo em anel', () => {
    expect(goalWidget(family, health({ guilherme: { goal: ['Chegar a 80 kg', 60] } }), 'guilherme')).toMatchObject({ mine: true, title: 'Chegar a 80 kg', percentComplete: 60, others: 0 });
  });
  it('[RF-INI-PAINEL-006] C02 Vários objetivos na família', () => {
    const both = health({ guilherme: { goal: ['Chegar a 80 kg', 60], goals: 3 }, marina: { goal: ['Correr 5 km', 35] } });
    expect(goalWidget(family, both, 'guilherme')).toMatchObject({ mine: true, others: 1 });
    expect(goalWidget(family, health({ guilherme: {}, marina: { goal: ['Correr 5 km', 35] } }), 'guilherme')).toMatchObject({ mine: false, member: marina, others: 0 });
  });
  it('[RF-INI-PAINEL-006] C03 Sem objetivo', () => {
    expect(goalWidget(family, health({ guilherme: {} }), 'guilherme')).toBeNull();
  });
});

describe('RF-INI-PAINEL-007 Dia completo de cada membro', () => {
  it('[RF-INI-PAINEL-007] C01 Dia completo', () => {
    const done = { food: { logged: { 0: ALL } }, training: { state: 'done', asked: { 0: true } } } as const;
    expect(progress(done.food, done.training)).toMatchObject({ done: 5, total: 5, complete: true });
    const rings = (h: HomeHealthSummary | null) => diaryRings([marina], nutrition({ marina: done.food }), h)[0]!.dayComplete;
    expect(rings(health({ marina: done.training }))).toBe(true);
    // Health did not answer: no tick on a day that may not be complete (INI-P-24).
    expect(rings(null)).toBe(false);
  });
  it('[RF-INI-PAINEL-007] C02 Dia de folga conta', () => {
    expect(progress({ logged: { 0: ALL } }, { state: 'rest' })).toMatchObject({ done: 4, total: 4, complete: true });
  });
  it('[RF-INI-PAINEL-007] C03 Widget Dia completo mostra o que falta', () => {
    expect(progress({ logged: { 0: ALL.slice(0, 3) } }, { state: 'scheduled', asked: { 0: false } })).toEqual({ done: 3, total: 5, missingMeals: ['dinner'], missingAnyMeals: 0, missingWorkout: true, complete: false });
    // Without a menu, three meals; a meal outside the menu does not stand for one of it.
    expect(progress({ planned: [], logged: { 0: ['lunch'] } })).toMatchObject({ done: 1, total: 3, missingMeals: [], missingAnyMeals: 2, complete: false });
    expect(progress({ planned: ['lunch', 'dinner'], logged: { 0: ['lunch', 'late_snack'] } })).toMatchObject({ done: 1, total: 2, missingMeals: ['dinner'] });
  });
  it('[RF-INI-PAINEL-007] C06 Saúde escondida no ambiente', () => {
    expect(progress({ logged: { 0: ALL } })).toMatchObject({ done: 4, total: 4, complete: true });
  });
});

describe('RF-INI-PAINEL-008 Sequência de dias completos', () => {
  it('[RF-INI-PAINEL-008] C01 Sequência em andamento', () => {
    expect(streak(completeFor([1, 2, 3, 4, 5, 6]))).toEqual({ days: 6, todayComplete: false, openEnded: false });
  });
  it('[RF-INI-PAINEL-008] C02 Sequência cresce no dia feito', () => {
    expect(streak(completeFor([0, 1, 2, 3, 4, 5, 6]))).toEqual({ days: 7, todayComplete: true, openEnded: false });
    // The whole period is complete: the days before it may count too.
    expect(streak(completeFor([1, 2, 3, 4, 5, 6, 7])).openEnded).toBe(true);
  });
  it('[RF-INI-PAINEL-008] C03 Dia perdido zera a sequência', () => {
    expect(streak(completeFor([2, 3, 4])).days).toBe(0);
    expect(streak(completeFor([1, 2, 3]), { asked: { 1: false } }).days).toBe(0);
  });
  it('[RF-INI-PAINEL-008] C04 A semana da família', () => {
    const week = (lost: Food) => familyWeek(family, nutrition({ guilherme: completeFor([0, 1, 2]), marina: lost, lia: {} }), health({}), now);
    expect(week(completeFor([0, 1]))).toBe(2);
    expect(week(completeFor([1]))).toBe(1);
  });
  it('[RF-INI-PAINEL-008] C05 Registro atrasado refaz a sequência', () => {
    const before = completeFor([2, 3, 4, 5, 6]);
    expect(streak({ logged: { ...before.logged, 1: ALL.slice(0, 3) } }).days).toBe(0);
    expect(streak({ logged: { ...before.logged, 1: ALL } }).days).toBe(6);
  });
  it('[RF-INI-PAINEL-008] C06 Mudar o plano não muda os dias passados', () => {
    // The service answers each day by the plan in force on it: the past rest day still asks for nothing.
    expect(streak(completeFor([1, 2]), { state: 'scheduled', asked: { 0: false } }).days).toBe(2);
  });
  it('[RF-INI-PAINEL-008] C07 O recorde é o maior entre os aparelhos', () => {
    const now6 = streak(completeFor([1, 2, 3, 4, 5, 6]));
    expect([bestStreak(12, now6), bestStreak(4, now6), bestStreak(undefined, now6)]).toEqual([12, 6, 6]);
  });
  it('[RF-INI-PAINEL-011] o período de uma abertura cobre 92 dias, hoje incluído', () => {
    expect(summaryPeriod(now)).toEqual({ date: '2026-12-08', from: '2026-09-08' });
  });
});

describe('RF-INI-PAINEL-010 Dados de todos os membros que o usuário pode ver', () => {
  const list = [marina, lia, person('ana', 'adult', 'pending'), guilherme, person('jose', 'adult', 'removed')];
  it('[RF-INI-PAINEL-010] C01 Adultos e dependentes', () => {
    expect(diaryRings(panelMembers(list, 'guilherme'), nutrition({}), health({})).map((r) => r.member.memberId)).toEqual(['guilherme', 'marina', 'lia']);
  });
  it('[RF-INI-PAINEL-010] C02 Membro que ainda não entrou', () => {
    expect(panelMembers(list, 'guilherme').map((m) => m.memberId)).not.toContain('ana');
  });
  it('[RF-INI-PAINEL-010] C03 Quem está usando vem primeiro', () => {
    expect(panelMembers(list, 'lia').map((m) => m.memberId)).toEqual(['lia', 'marina', 'guilherme']);
  });
});

describe('RF-INI-PAINEL-012 Widget Cardápio da semana', () => {
  const week = Array.from({ length: 7 }, (_, i) => ALL.map((meal) => [`2026-12-${String(7 + i).padStart(2, '0')}`, meal, `${meal} ${i}`] as const)).flat();
  const food = nutrition({ guilherme: { logged: { 0: ALL.slice(0, 3), 1: ALL } } });
  it('[RF-INI-PAINEL-012] C01 Semana do cardápio', () => {
    const w = menuWeek([menu(week)], food, 'guilherme', now)!;
    expect([w.logged, w.total, w.days.length]).toEqual([7, 28, 7]);
    expect(w.days.map((d) => d.today)).toEqual([false, true, false, false, false, false, false]);
    expect(w.days[1]!.meals.map((m) => m.logged)).toEqual([true, true, true, false]);
  });
  it('[RF-INI-PAINEL-012] C02 Próximo dia', () => {
    expect(menuWeek([menu(week)], food, 'guilherme', now)?.tomorrow).toEqual({ lunch: 'lunch 2', dinner: 'dinner 2' });
    // On a Sunday tomorrow is in next week's menu.
    const sunday = new Date(2026, 11, 13, 12);
    expect(menuWeek([menu(week), menu([['2026-12-14', 'dinner', 'Sopa']], 'approved', '2026-12-14')], food, 'guilherme', sunday)?.tomorrow).toEqual({ lunch: null, dinner: 'Sopa' });
  });
  it('[RF-INI-PAINEL-012] C04 Semana sem cardápio', () => {
    expect(menuWeek([null], food, 'guilherme', now)).toBeNull();
  });
});

describe('RF-INI-PAINEL-001 e -009 Ordem e estados', () => {
  it('[RF-INI-PAINEL-001] C01 Ordem do painel, sem os widgets de um módulo escondido (DEC-330)', () => {
    expect(panelOrder({ diary: true, menu: true, workouts: true, goals: true })).toEqual(['diary', 'menuToday', 'workoutToday', 'celebration', 'fullDay', 'streak', 'menuWeek', 'workoutWeek', 'goals']);
    expect(panelOrder({ diary: true, menu: false, workouts: false, goals: false })).toEqual(['diary', 'celebration', 'fullDay', 'streak']);
    expect(panelOrder({ diary: false, menu: false, workouts: true, goals: true })).toEqual(['workoutToday', 'workoutWeek', 'goals']);
  });
  it('[RF-INI-PAINEL-009] C01 Tudo vazio na família nova', () => {
    const n = nutrition({ guilherme: { planned: [] } });
    const h = health({ guilherme: { state: 'no_plan' } });
    expect(diaryIsEmpty(n)).toBe(true);
    expect(todayMenu([], now)).toBeNull();
    expect(todayWorkouts([guilherme], h, 'guilherme')).toBeNull();
    expect(goalWidget([guilherme], h, 'guilherme')).toBeNull();
    expect(menuWeek([], n, 'guilherme', now)).toBeNull();
  });
  it('[RF-INI-PAINEL-009] C02 Em andamento e C03 feito no dia: feito quando todos os adultos completaram, com ou sem o dependente', () => {
    const rest = health({ guilherme: { state: 'rest' }, marina: { state: 'rest' }, lia: { state: 'rest' } });
    const half = nutrition({ guilherme: { logged: { 0: ALL } }, marina: { logged: { 0: ['breakfast'] } }, lia: {} });
    expect(diaryIsEmpty(half)).toBe(false);
    expect(diaryDone(diaryRings(family, half, rest))).toBe(false);
    expect(diaryDone(diaryRings(family, nutrition({ guilherme: { logged: { 0: ALL } }, marina: { logged: { 0: ALL } }, lia: {} }), rest))).toBe(true);
  });
});

describe('RF-INI-PAINEL-007, -008 e -011 O dia de quem está usando', () => {
  const full = nutrition({ guilherme: { logged: { 0: ALL } } });
  const rest = health({ guilherme: { state: 'rest' } });
  it('[RF-INI-PAINEL-007] C04 Comemoração uma vez por dia', () => {
    const day = todayOf('guilherme', full, rest);
    expect(celebratesNow(day, TODAY, null)).toBe(true);
    expect(celebratesNow(day, TODAY, TODAY)).toBe(false);
    expect(celebratesNow(day, TODAY, '2026-12-07')).toBe(true);
    expect(celebratesNow(todayOf('guilherme', nutrition({ guilherme: {} }), rest), TODAY, null)).toBe(false);
  });
  it('[RF-INI-PAINEL-007] C05 e [RF-INI-PAINEL-008] C08 um dos módulos não responde: o dia não é conhecido', () => {
    expect(todayOf('guilherme', full, undefined)).toBeUndefined();
    expect(todayOf('guilherme', undefined, rest)).toBeUndefined();
    expect(todayOf('guilherme', full, 'hidden')?.complete).toBe(true);
    // Nothing to celebrate, and the record stays as it was kept.
    expect(celebratesNow(undefined, TODAY, null)).toBe(false);
    expect(bestStreak(12, { days: 0 })).toBe(12);
  });
  it('[RF-INI-PAINEL-008] C01 a sequência que enche um período continua no anterior até o dia que a quebrou', () => {
    const all = Object.fromEntries(Array.from({ length: 8 }, (_, ago) => [ago, ALL]));
    expect(earlierRun('guilherme', nutrition({ guilherme: { logged: all } }), undefined)).toEqual({ days: 8, openEnded: true });
    expect(earlierRun('guilherme', nutrition({ guilherme: { logged: { 0: ALL, 1: ALL } } }), undefined)).toEqual({ days: 2, openEnded: false });
    expect(earlierRun('guilherme', nutrition({ marina: {} }), undefined)).toEqual({ days: 0, openEnded: false });
  });
  it('[RF-INI-PAINEL-011] C01 Resumo do dia no topo, C02 acima da meta, C03 só quem está usando e C04 sem meta', () => {
    const n = nutrition({ guilherme: { kcal: 1240, target: 2100 }, marina: { kcal: 1950, target: 1800 }, lia: { kcal: 500 } });
    expect(energyToday('guilherme', n)).toEqual({ consumedKcal: 1240, targetKcal: 2100, over: false, differenceKcal: 860 });
    expect(energyToday('marina', n)).toEqual({ consumedKcal: 1950, targetKcal: 1800, over: true, differenceKcal: 150 });
    expect(energyToday('lia', n)).toBeNull();
  });
});
