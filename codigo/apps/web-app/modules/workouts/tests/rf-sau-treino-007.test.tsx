// @vitest-environment jsdom
// RF-SAU-TREINO-007 — Registrar sessão de treino (lado do plano: o que a lista mostra depois da sessão).
// The session flow itself (Iniciar treino → Concluir treino) is covered by the RF-SAU-EXECUCAO suites.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { cycleAfterLog, instantOf, oldestLogDate } from '../src/domain/quick-log.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const TODAY_7AM = new Date(2026, 11, 8, 7).toISOString();

/** Opens "Registrar treino feito" from the actions of the workout on screen. */
const openLog = async () => {
  fireEvent.click(await button('Ações do treino'));
  fireEvent.click(await button(/^Registrar como feito/));
  return within(await screen.findByRole('dialog', { name: 'Registrar treino feito' }));
};

describe('RF-SAU-TREINO-007', () => {
  it('[RF-SAU-TREINO-007] C01 Registrar sessão', async () => {
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => recordFakeSession(f.state.library, { sessionId: 's-today', memberId: 'm-guilherme', workoutId: 'w-legs-1', workoutName: 'Pernas 1', performedAt: TODAY_7AM, exercises: [] }),
    });
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    await waitFor(() => expect(days.getByText('Pernas 1').closest('a')!.textContent).toContain('hoje'));
    expect(fake.state.library.sessions.at(-1)).toMatchObject({ workoutId: 'w-legs-1', performedAt: TODAY_7AM, planPosition: 2 });
  });

  it('[RF-SAU-TREINO-007] C02 Sessão com ajustes', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const before = JSON.stringify(fake.state.library.workouts.get('w-legs-1'));
    recordFakeSession(fake.state.library, {
      sessionId: 's-adj', memberId: 'm-guilherme', workoutId: 'w-legs-1', workoutName: 'Pernas 1', performedAt: TODAY_7AM,
      exercises: [{ exerciseId: 'back-squat', exerciseName: 'Agachamento livre', sets: [{ setIndex: 0, loadKg: 65, reps: 10 }] as never }],
    });
    expect(JSON.stringify(fake.state.library.workouts.get('w-legs-1'))).toBe(before);
    const history = await fake.library.getExerciseHistory('m-guilherme', 'back-squat');
    expect(history[0]!.sets[0]!.loadKg).toBe(65);
    expect(await screen.findByText('4 × 10, 8, 8, 6 · 60 a 80 kg')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-007] C03 Dependente com conta vinculada', async () => {
    await renderWorkouts('/workouts?state=dependente', { edit: (f) => { f.state.household.viewerMemberId = THEO; } });
    expect(await screen.findByText('Corpo todo')).toBeTruthy();
    expect(await screen.findByRole('button', { name: /Iniciar treino · Dia/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-007] C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)', async () => {
    const fake = await renderWorkouts('/workouts?day=2', { protoStates: false });
    const sheet = await openLog();
    expect(sheet.getByText('Puxar 1 · sem as séries. O Dia 2 conta como feito, e o próximo passa a ser o Dia 3.')).toBeTruthy();
    // Now is 8 December, 19:42; the duration is the workout's estimate.
    expect(sheet.getByRole('button', { name: /^Data/ }).textContent).toMatch(/^Hoje · 8 dez/);
    expect((sheet.getByLabelText('Hora') as HTMLInputElement).value).toBe('19:42');
    const minutes = (sheet.getByLabelText('Duração') as HTMLInputElement).value;
    expect(Number(minutes)).toBe(fake.state.library.workouts.get('w-pull-1')!.estimatedMinutes);
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(await screen.findByText('Puxar 1 registrado hoje. O próximo é o Dia 3.')).toBeTruthy();
    expect(fake.state.library.sessions.at(-1)).toMatchObject({ memberId: GUILHERME, workoutId: 'w-pull-1', performedAt: new Date(2026, 11, 8, 19, 42).toISOString(), durationMinutes: Number(minutes), planPosition: 1, exercises: [] });
    const days = within(screen.getByRole('list', { name: 'Dias do plano de treino', hidden: true }));
    await waitFor(() => expect(days.getByText('Puxar 1').closest('a')!.textContent).toContain('hoje'));
    await waitFor(() => expect(days.getByText('Pernas 1').closest('a')!.textContent).toContain('Próximo'));
  });

  it('[RF-SAU-TREINO-007] C04 fora do ciclo e no plano semanal, sem falar do próximo dia', async () => {
    await renderWorkouts('/workouts?workout=w-mobilidade', { protoStates: false, variant: 'planos' });
    const sheet = await openLog();
    expect(sheet.getByText('Mobilidade de quadril · sem as séries.')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(await screen.findByText('Mobilidade de quadril registrado hoje.')).toBeTruthy();
    cleanup();
    await renderWorkouts(`/workouts?member=${MARINA}&workout=w-marina-b`, { protoStates: false });
    expect((await openLog()).queryByText(/conta como feito/)).toBeNull();
  });

  it('[RF-SAU-TREINO-007] C04 recusado pelo serviço: a folha fica aberta e tentar de novo registra uma vez só', async () => {
    const fake = await renderWorkouts('/workouts?day=2', { protoStates: false });
    const before = fake.state.library.sessions.length;
    const sheet = await openLog();
    fake.state.library.failNext = true;
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(await screen.findByText('Não foi possível registrar o treino. Tente de novo.')).toBeTruthy();
    expect(fake.state.library.sessions).toHaveLength(before);
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(fake.state.library.sessions).toHaveLength(before + 1));
  });

  it('[RF-SAU-TREINO-007] C05 Registro rápido de um dia anterior', async () => {
    const fake = await renderWorkouts('/workouts?day=2', { protoStates: false });
    const sheet = await openLog();
    // The future is refused: later today by the time, other days by the calendar.
    fireEvent.change(sheet.getByLabelText('Hora'), { target: { value: '23:30' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(await sheet.findByText('Informe uma hora até agora.')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: /^Data/ }));
    expect(await screen.findByText('Até hoje e no máximo 30 dias atrás.')).toBeTruthy();
    // A date typed out of the limits shows the error in the field and is not sent.
    fireEvent.click(await button('Digitar'));
    fireEvent.change(document.querySelector('[id$="-typed"]')!, { target: { value: '07/11/2026' } });
    fireEvent.click(await button('Usar 07/11/2026'));
    expect(await sheet.findByText('Informe uma data dos últimos 30 dias.')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(fake.state.library.sessions.some((x) => x.performedAt.startsWith('2026-11-07') && x.workoutId === 'w-pull-1')).toBe(false);
    fireEvent.click(sheet.getByRole('button', { name: /^Data/ }));
    fireEvent.click(await button('Próximo mês'));
    const day = (iso: string) => document.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;
    expect(day('2026-12-09').getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(day('2026-12-07'));
    fireEvent.click(await button('Usar 7 de dezembro'));
    fireEvent.change(sheet.getByLabelText('Hora'), { target: { value: '18:00' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar' }));
    expect(await screen.findByText('Puxar 1 registrado ontem. O próximo é o Dia 3.')).toBeTruthy();
    expect(fake.state.library.sessions.at(-1)!.performedAt).toBe(new Date(2026, 11, 7, 18).toISOString());
    const days = within(screen.getByRole('list', { name: 'Dias do plano de treino', hidden: true }));
    await waitFor(() => expect(days.getByText('Puxar 1').closest('a')!.textContent).toContain('ontem'));
  });

  it('[RF-SAU-TREINO-007] C06 Treino em andamento', async () => {
    const edit = (f: Awaited<ReturnType<typeof renderWorkouts>>) => void f.session.startSession(GUILHERME, 'w-pull-1', 's-open');
    await renderWorkouts('/workouts?day=2', { protoStates: false, edit });
    expect((await screen.findByRole('link', { name: 'Continuar treino' })).getAttribute('href')).toContain('/workouts/session');
    fireEvent.click(await button('Ações do treino'));
    expect(await button('Excluir treino')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Registrar como feito/ })).toBeNull();
    cleanup();
    // Another workout of the plan still takes the quick log.
    await renderWorkouts('/workouts?day=3', { protoStates: false, edit });
    fireEvent.click(await button('Ações do treino'));
    expect(await button(/^Registrar como feito/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Continuar treino' })).toBeNull();
  });

  it('dia que conta como feito, datas e horas aceitas', () => {
    const cycle = ['a', 'b', null, 'a', 'c'].map((workoutId) => ({ workoutId }));
    const plan = { planId: 'p', name: 'P', model: 'cycle' as const, cycle };
    // The same workout twice in the cycle: the one from the next position on, as the service does.
    expect(cycleAfterLog(plan, 1, 'a')).toEqual({ done: 3, next: 4 });
    expect(cycleAfterLog(plan, 4, 'a')).toEqual({ done: 0, next: 1 });
    expect(cycleAfterLog(plan, null, 'c')).toEqual({ done: 4, next: 0 });
    expect(cycleAfterLog(plan, 0, 'x')).toBeNull();
    expect(cycleAfterLog(null, null, 'a')).toBeNull();
    expect(oldestLogDate('2026-12-08')).toBe('2026-11-08');
    expect(instantOf('2026-12-07', '18:00')).toEqual(new Date(2026, 11, 7, 18));
    expect(instantOf('2026-12-07', '')).toBeNull();
    expect(instantOf('2026-12-07', '25:00')).toBeNull();
  });
});
