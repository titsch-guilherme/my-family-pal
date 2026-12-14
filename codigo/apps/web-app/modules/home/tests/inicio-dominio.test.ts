// Unit cases of module 07 (07-inicio) in the web-app: rules of the Home that do not depend on the screen.
import { describe, expect, it } from 'vitest';
import { firstSteps } from '../src/domain/first-steps.ts';
import { firstName, greetingPeriod, msUntilNextGreeting } from '../src/domain/greeting.ts';
import { currentWindow, nextMeal, type WeekMenu } from '../src/domain/meals.ts';
import { nextWorkout } from '../src/domain/next-workout.ts';
import { noticeStack } from '../src/domain/notices.ts';
import { weekStartOf } from '../src/domain/calendar.ts';

// Tuesday, 8 December 2026, in the device's time zone (the tests run with TZ set by vitest config or the machine's).
const at = (hh: number, mm = 0, day = 8) => new Date(2026, 11, day, hh, mm);

describe('RF-INI-RESUMO-001 Saudação com o nome e a data', () => {
  it('[RF-INI-RESUMO-001] C01 Bom dia de 5h00 até 11h59', () => {
    expect(greetingPeriod(at(5))).toBe('morning');
    expect(greetingPeriod(at(11, 59))).toBe('morning');
  });
  it('[RF-INI-RESUMO-001] C02 Boa tarde de 12h00 até 17h59', () => {
    expect(greetingPeriod(at(12))).toBe('afternoon');
    expect(greetingPeriod(at(17, 59))).toBe('afternoon');
  });
  it('[RF-INI-RESUMO-001] C03 Boa noite a partir das 18h00', () => {
    expect(greetingPeriod(at(18))).toBe('evening');
    expect(greetingPeriod(at(23, 59))).toBe('evening');
  });
  it('[RF-INI-RESUMO-001] C04 Madrugada ainda é noite', () => {
    expect(greetingPeriod(at(4, 59))).toBe('evening');
    expect(greetingPeriod(at(0, 30))).toBe('evening');
  });
  it('[RF-INI-RESUMO-001] C05 Vale o horário de onde o membro está: o relógio local do aparelho decide', () => {
    expect(greetingPeriod(new Date(2026, 11, 8, 9, 0))).toBe('morning');
    expect(firstName('Guilherme Titschkoski')).toBe('Guilherme');
  });
  it('[RF-INI-RESUMO-001] C06 A saudação muda com o Início aberto: o próximo limite é calculado', () => {
    expect(msUntilNextGreeting(at(11, 59))).toBe(60_000);
    expect(msUntilNextGreeting(at(17, 30))).toBe(30 * 60_000);
    expect(msUntilNextGreeting(at(23))).toBe(6 * 60 * 60_000);
  });
});

const menu = (meals: [string, WeekMenu['meals'][number]['meal'], string][], status: WeekMenu['status'] = 'approved'): WeekMenu => ({
  menuId: 'M1',
  weekStart: '2026-12-07',
  status,
  meals: meals.map(([date, meal, name], i) => ({ date, meal, recipeId: `R${i}`, recipeName: name })),
});

describe('RF-INI-RESUMO-003 Próxima refeição da família', () => {
  const today = '2026-12-08';
  const tomorrow = '2026-12-09';

  it('[RF-INI-RESUMO-003] C01 Refeição da janela atual', () => {
    const m = menu([[today, 'lunch', 'Arroz, feijão e frango grelhado']]);
    expect(nextMeal([m], at(13))?.meal.recipeName).toBe('Arroz, feijão e frango grelhado');
  });
  it('[RF-INI-RESUMO-003] C02 Troca de janela às 14h01', () => {
    const m = menu([[today, 'lunch', 'Almoço'], [today, 'afternoon_snack', 'Lanche'], [today, 'dinner', 'Jantar']]);
    expect(currentWindow(at(14)).slot).toBe('lunch');
    expect(nextMeal([m], at(14, 1))?.meal.meal).toBe('afternoon_snack');
  });
  it('[RF-INI-RESUMO-003] C03 Jantar até as 22h', () => {
    const m = menu([[today, 'dinner', 'Frango ao curry com arroz integral']]);
    expect(nextMeal([m], at(19, 30))?.meal.recipeName).toBe('Frango ao curry com arroz integral');
    expect(currentWindow(at(22)).slot).toBe('dinner');
    expect(currentWindow(at(22, 1)).slot).toBe('late_snack');
  });
  it('[RF-INI-RESUMO-003] C04 Refeição da janela que não está no cardápio: a seguinte', () => {
    const m = menu([[today, 'dinner', 'Sopa']]);
    expect(nextMeal([m], at(15))?.meal.meal).toBe('dinner');
  });
  it('[RF-INI-RESUMO-003] C05 Janela da noite sem lanche: café da manhã de amanhã', () => {
    const m = menu([[tomorrow, 'breakfast', 'Panqueca']]);
    const next = nextMeal([m], at(23));
    expect(next?.meal.meal).toBe('breakfast');
    expect(next?.tomorrow).toBe(true);
  });
  it('[RF-INI-RESUMO-003] C06 Lanche da noite no cardápio', () => {
    const m = menu([[today, 'late_snack', 'Iogurte com granola'], [tomorrow, 'breakfast', 'Panqueca']]);
    expect(nextMeal([m], at(23))?.meal.recipeName).toBe('Iogurte com granola');
    // After midnight the late-night snack is still the evening's (until 4:00).
    expect(nextMeal([m], at(1, 0, 9))?.meal.recipeName).toBe('Iogurte com granola');
  });
  it('[RF-INI-RESUMO-003] C07 Cardápio ainda em rascunho', () => {
    expect(nextMeal([menu([[today, 'lunch', 'X']], 'draft')], at(12))?.draft).toBe(true);
  });
  it('[RF-INI-RESUMO-003] C08 Semana sem cardápio: sem cartão', () => {
    expect(nextMeal([null], at(12))).toBeNull();
    expect(weekStartOf(at(12))).toBe('2026-12-07');
    expect(weekStartOf(at(12, 0, 13))).toBe('2026-12-07');
  });
});

describe('RF-INI-RESUMO-002 Pilha de avisos que pedem ação', () => {
  const invite = { inviteId: 'I1', invitedName: 'Ana', targetMemberId: 'MA' };
  it('[RF-INI-RESUMO-002] C01 Cardápio da semana em rascunho', () => {
    const stack = noticeStack({ menu: { menuId: 'M1', status: 'draft' }, weekStart: '2026-12-07' }, new Set());
    expect(stack.map((n) => n.key)).toEqual(['draft-menu:M1']);
  });
  it('[RF-INI-RESUMO-002] C02 Pilha com mais de um aviso, na ordem convite, rascunho', () => {
    const stack = noticeStack({ failedInvites: [invite], menu: { menuId: 'M1', status: 'draft' }, weekStart: '2026-12-07' }, new Set());
    expect(stack.map((n) => n.kind)).toEqual(['failed-invite', 'draft-menu']);
  });
  it('[RF-INI-RESUMO-002] C03 Dispensar mostra o próximo', () => {
    const stack = noticeStack({ failedInvites: [invite], menu: null, weekStart: '2026-12-07' }, new Set(['failed-invite:I1']));
    expect(stack.map((n) => n.key)).toEqual(['no-menu:2026-12-07']);
  });
  it('[RF-INI-RESUMO-002] C04 Resolver mostra o próximo: o item deixa de se aplicar', () => {
    const stack = noticeStack({ failedInvites: [], menu: { menuId: 'M1', status: 'approved' }, weekStart: '2026-12-07' }, new Set());
    expect(stack).toEqual([]);
  });
  it('[RF-INI-RESUMO-002] C05 Aviso dispensado não volta enquanto o item for o mesmo; um rascunho novo volta', () => {
    const dismissed = new Set(['draft-menu:M1']);
    expect(noticeStack({ menu: { menuId: 'M1', status: 'draft' }, weekStart: '2026-12-07' }, dismissed)).toEqual([]);
    expect(noticeStack({ menu: { menuId: 'M2', status: 'draft' }, weekStart: '2026-12-07' }, dismissed)).toHaveLength(1);
  });
  it('[RF-INI-RESUMO-002] C06 Nada pendente', () => {
    expect(noticeStack({ failedInvites: [], menu: { menuId: 'M1', status: 'approved' }, weekStart: '2026-12-07' }, new Set())).toEqual([]);
  });
});

describe('RF-INI-RESUMO-004 Próximo treino de quem está usando', () => {
  const days = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((weekday) => ({
    weekday,
    workoutId: weekday === 'wed' ? 'W1' : null,
    time: weekday === 'wed' ? '18:00' : null,
  }));
  it('[RF-INI-RESUMO-004] C01 Próximo treino amanhã às 18:00', () => {
    const plan = { active: { model: 'weekly' as const, days }, next: { weekday: 'wed', workoutId: 'W1', workoutName: 'Treino A — Peito e tríceps' } };
    expect(nextWorkout(plan, at(9))).toEqual({ workoutId: 'W1', name: 'Treino A — Peito e tríceps', day: { kind: 'tomorrow' }, time: '18:00' });
  });
  it('[RF-INI-RESUMO-004] C02 Sem plano de treino: sem cartão', () => {
    expect(nextWorkout({ active: null, next: null }, at(9))).toBeNull();
    expect(nextWorkout(null, at(9))).toBeNull();
  });
});

describe('RF-INI-PASSOS-001 e -002 Primeiros passos', () => {
  const fresh = { isAdmin: true, otherMembers: 0, recipes: 0, ownWorkouts: 0, ownConversations: 0, assistantLaunched: true };
  it('[RF-INI-PASSOS-001] C01 Família recém-criada: quatro passos, na ordem', () => {
    expect(firstSteps(fresh, false)?.map((s) => s.id)).toEqual(['add-members', 'first-recipe', 'first-workout', 'talk-to-assistant']);
  });
  it('[RF-INI-PASSOS-001] C03 Membro que entra numa família já organizada não vê os primeiros passos', () => {
    expect(firstSteps({ isAdmin: false, otherMembers: 2, recipes: 5, ownWorkouts: 1, ownConversations: 1, assistantLaunched: true }, false)).toBeNull();
    // Without admin rights "Adicionar membros" is not a step (RN-INI-PASSOS-001).
    expect(firstSteps({ ...fresh, isAdmin: false }, false)?.map((s) => s.id)).toEqual(['first-recipe', 'first-workout', 'talk-to-assistant']);
  });
  it('[RF-INI-PASSOS-002] C01 Passo concluído e C02 treino cadastrado', () => {
    const steps = firstSteps({ ...fresh, recipes: 1, ownWorkouts: 2 }, false)!;
    expect(steps.filter((s) => s.done).map((s) => s.id)).toEqual(['first-recipe', 'first-workout']);
  });
  it('[RF-INI-PASSOS-002] C03 Todos os passos concluídos: a área some', () => {
    expect(firstSteps({ isAdmin: true, otherMembers: 1, recipes: 1, ownWorkouts: 1, ownConversations: 1, assistantLaunched: true }, false)).toBeNull();
  });
  it('[RF-INI-RESUMO-006] C01 sem o Assistente lançado, o passo do assistente não aparece', () => {
    expect(firstSteps({ ...fresh, assistantLaunched: false }, false)?.map((s) => s.id)).toEqual(['add-members', 'first-recipe', 'first-workout']);
    // INI-P-10: while QRY-ListConversations is not served, the step is not done.
    const { ownConversations: _unknown, ...noConversations } = fresh;
    expect(firstSteps(noConversations, false)?.at(-1)).toEqual({ id: 'talk-to-assistant', done: false });
  });
  it('[RF-INI-PASSOS-003] C01 Dispensar esconde a área', () => {
    expect(firstSteps(fresh, true)).toBeNull();
  });
});
