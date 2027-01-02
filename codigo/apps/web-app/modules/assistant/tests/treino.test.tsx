// @vitest-environment jsdom
// The workout conducted by the assistant (RF-IA-TREINO-001 to -008): the panel over a health service with one session.
import { QueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guide, workoutOfToday } from '../src/adapters/outbound/prototype-views.ts';
import type { MessagePart } from '../src/domain/conversation.ts';
import { contextOf, type Workout } from '../src/domain/workout.ts';
import { button, DONE, FakeDevice, field, open, PULL, says, ScriptedGateway, ScriptedWorkouts, send, setOnline, STARTED } from './harness.tsx';

let keyboardOpen = false;
vi.mock('@mfp/ui', async (original) => ({ ...(await original<typeof import('@mfp/ui')>()), useKeyboardOpen: () => keyboardOpen }));

const touch = (name: string) => act(async () => void fireEvent.click(button(name)));
const panel = () => screen.getByRole('region', { name: 'Treino em andamento' });
const value = (name: string) => within(screen.getByRole('group', { name })).getByText(/^[\d.,]+$/).textContent;

async function train(session: Workout | null = PULL, { entered = true } = {}) {
  const workouts = new ScriptedWorkouts(session);
  const device = new FakeDevice();
  const gateway = await open(new ScriptedGateway(), undefined, '/assistant', workouts, device);
  if (entered) await touch('Continuar com o assistente');
  return { workouts, device, gateway };
}
/** One second on the screen for each one on the clock. */
const wait = async (device: FakeDevice, seconds: number) => {
  for (let second = 0; second < seconds; second += 1) {
    device.time += 1000;
    await act(async () => vi.advanceTimersByTime(1000));
  }
};
const allDone = (): Workout => ({ ...PULL, exercises: PULL.exercises.map((exercise) => ({ ...exercise, sets: exercise.sets.map((set) => ({ ...set, completedAt: PULL.lastActivityAt })) })) });

beforeEach(() => {
  keyboardOpen = false;
});

describe('entering and leaving', () => {
  it('[RF-IA-TREINO-001] C02 Treino de hoje com botão', async () => {
    const gateway = new ScriptedGateway();
    const workouts = new ScriptedWorkouts();
    await open(gateway, { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [workoutOfToday()] }] }, '/assistant', workouts);
    const card = screen.getByRole('region', { name: 'Puxar 1' });
    expect(within(card).getByText('Treino de hoje')).toBeTruthy();
    expect(within(card).getAllByRole('listitem')).toHaveLength(7);
    // Nothing starts before the touch.
    expect(workouts.calls).toEqual([]);
    await touch('Começar treino');
    expect(workouts.calls).toEqual(['start puxar-1']);
    expect(panel()).toBeTruthy();
    expect(gateway.requests).toEqual([]);
    // Touched again, there is no second session.
    await touch('Começar treino');
    expect(workouts.calls).toEqual(['start puxar-1']);
  });

  it('[RF-IA-TREINO-001] C03 Sessão já em andamento', async () => {
    await train(PULL, { entered: false });
    expect(screen.getByText('Treino em andamento')).toBeTruthy();
    expect(screen.getByText('Puxar 1')).toBeTruthy();
    await touch('Continuar com o assistente');
    expect(within(panel()).getByRole('heading', { name: 'Puxada na polia' })).toBeTruthy();
    expect(within(panel()).getByText('Série 2 de 3')).toBeTruthy();
  });

  it('[RF-IA-TREINO-001] C05 Sair do modo', async () => {
    const { workouts } = await train();
    await touch('Sair do modo treino');
    expect(screen.queryByRole('region', { name: 'Treino em andamento' })).toBeNull();
    expect(workouts.calls).toEqual([]);
    await touch('Voltar ao treino');
    expect(within(panel()).getByText('Série 2 de 3')).toBeTruthy();
  });

  it('opens by itself when the assistant starts the workout that was asked for', async () => {
    const { workouts, gateway } = await train(null, { entered: false });
    await send('começa meu treino');
    workouts.session = { ...PULL, revision: 1 };
    await gateway.say(STARTED, { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.saving' }, says('Puxar 1 começou.'), DONE, 'end');
    expect(panel()).toBeTruthy();
  });

  it('[RF-IA-TREINO-002] C06 Mesma sessão da tela de execução: the other screens read again after each change of the panel', async () => {
    const readAgain = vi.spyOn(QueryClient.prototype, 'invalidateQueries');
    const others = () => readAgain.mock.calls.filter(([filters]) => filters?.predicate?.({ queryKey: ['workouts', 'session', 'guilherme'] } as never)).length;
    const { workouts } = await train(null, { entered: false });
    expect(others()).toBe(0);
    workouts.session = PULL;
    await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    expect(others()).toBe(1);
    await touch('Continuar com o assistente');
    await touch('Registrar série');
    expect(others()).toBe(2);
    readAgain.mockRestore();
  });

  it('shows nothing without a workout', async () => {
    await train(null, { entered: false });
    expect(screen.queryByText('Treino em andamento')).toBeNull();
  });
});

describe('the panel', () => {
  it('[RF-IA-TREINO-002] C01 O que o painel mostra', async () => {
    await train();
    expect(within(panel()).getByText('Exercício 2 de 3 · 31:20 de treino')).toBeTruthy();
    expect([value('Carga'), value('Repetições')]).toEqual(['30', '10']);
  });

  it('[RF-IA-TREINO-002] C02 Sempre à vista', async () => {
    const { gateway } = await train();
    await send('oi');
    await gateway.say(STARTED, says('Olá'), DONE, 'end');
    // Outside what scrolls, right before the field.
    expect(panel().closest('.mfp-screen__body')).toBeNull();
    expect(panel().nextElementSibling).toBe(field().closest('form'));
  });

  it('[RF-IA-TREINO-002] C03 Alvos grandes', async () => {
    await train();
    // The sizes are of these classes of the design system.
    expect(button('Registrar série').className).toContain('mfp-workout-coach__primary');
    expect(button('Aumentar carga').className).toContain('mfp-workout-coach__step');
  });

  it('[RF-IA-TREINO-002] C04 Tela acesa', async () => {
    const { device } = await train();
    expect(device.awake).toBe(1);
    await touch('Sair do modo treino');
    expect(device.awake).toBe(0);
  });

  it('[RF-IA-TREINO-002] C05 Painel recolhido com o teclado', async () => {
    keyboardOpen = true;
    const { workouts } = await train();
    expect(within(panel()).getByText('Puxada na polia')).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Carga' })).toBeNull();
    await touch('Registrar');
    expect(workouts.calls).toEqual(['logSet 1.1']);
  });

  it('[RF-IA-TREINO-002] C06 Mesma sessão da tela de execução', async () => {
    const { workouts } = await train();
    await touch('Registrar série');
    expect(workouts.session?.exercises[1]?.sets[1]).toMatchObject({ reps: 10, loadKg: 30, completedAt: expect.any(String) });
    // Done on the workout screen, seen on the way back.
    workouts.session = { ...(workouts.session as Workout), revision: 12, name: 'Puxar 1 (novo)' };
    await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    expect(within(panel()).getByText('Puxar 1 (novo)')).toBeTruthy();
  });

  it('[RF-IA-TREINO-002] C07 Treino de dependente', async () => {
    await train({ ...PULL, target: { memberId: 'lia', displayName: 'Lia' } });
    expect(within(panel()).getByText('Treino de Lia')).toBeTruthy();
    await touch('Registrar série');
    expect(within(panel()).getByText('Treino de Lia')).toBeTruthy();
  });
});

describe('logging a set', () => {
  it('[RF-IA-TREINO-003] C01 Um toque', async () => {
    const { workouts } = await train();
    await touch('Registrar série');
    expect(workouts.calls).toEqual(['logSet 1.1']);
    expect(screen.getByRole('timer')).toBeTruthy();
  });

  it('[RF-IA-TREINO-003] C02 Ajustar antes de registrar', async () => {
    const { workouts } = await train();
    await touch('Aumentar carga');
    await touch('Diminuir repetições');
    expect([value('Carga'), value('Repetições')]).toEqual(['32,5', '9']);
    await touch('Registrar série');
    expect(workouts.session?.exercises[1]?.sets[1]).toMatchObject({ reps: 9, loadKg: 32.5 });
  });

  it('dumbbells go up by 1 kg, and the load never goes over the limit or under zero', async () => {
    await train({ ...PULL, current: 2 });
    await touch('Aumentar carga');
    expect(value('Carga')).toBe('9');
    for (let step = 0; step < 12; step += 1) await touch('Diminuir carga');
    expect(value('Carga')).toBe('0');
  });

  it('[RF-IA-TREINO-003] C07 Desfazer', async () => {
    const { workouts, gateway } = await train();
    const before = workouts.session as Workout;
    await send('fiz 10 com 30');
    const at = '2026-12-08T12:31:20.000Z';
    workouts.session = { ...before, revision: 8, exercises: before.exercises.map((exercise, i) => (i === 1 ? { ...exercise, sets: exercise.sets.map((set, n) => (n === 1 ? { ...set, completedAt: at } : set)) } : exercise)) };
    await gateway.say(
      STARTED,
      { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.saving' },
      { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'result_card', actionId: 'act1', domain: 'health', title: 'Série 2 registrada', meta: 'Puxada na polia · 30 kg × 10', undo: { state: 'available' } } },
      DONE,
      'end',
    );
    // Logged by talking: the rest begins as with a touch (RF-IA-TREINO-004).
    expect(screen.getByRole('timer')).toBeTruthy();
    workouts.session = { ...before, revision: 9 };
    await touch('Desfazer');
    expect(within(panel()).getByText('Série 2 de 3')).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
  });

  it('[RF-IA-TREINO-003] C08 O toque não chama o modelo', async () => {
    const { gateway } = await train();
    await touch('Registrar série');
    await touch('Pular descanso');
    await touch('Pular');
    expect(gateway.requests).toEqual([]);
  });

  it('[RF-IA-TREINO-003] C09 O treino mudou enquanto o assistente respondia', async () => {
    const { gateway } = await train();
    await touch('Aumentar carga');
    await send('fiz 10');
    // The revision of the request is what lets the service tell that the workout changed.
    expect(gateway.requests[0]?.sessionContext).toEqual({
      sessionId: 's1', revision: 7, workoutName: 'Puxar 1', exerciseIndex: 1, exerciseCount: 3, exerciseId: 'puxada', exerciseName: 'Puxada na polia',
      setIndex: 1, setCount: 3, setDone: false, suggestedWeightKg: 32.5, suggestedReps: 10, remainingSets: 3, remainingExercises: 2, startedAt: PULL.startedAt,
    });
    await touch('Registrar série');
    await gateway.say(STARTED, { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'notice', kind: 'stale', messageKey: 'assistant.workout.stale' } }, DONE, 'end');
    expect(screen.getByText('Nada foi registrado: o treino mudou enquanto eu respondia.')).toBeTruthy();
  });

  it('[RF-IA-TREINO-003] C03 the assistant is told whether the last set is done, whatever the panel still shows', () => {
    const last = (workout: Workout) => {
      const context = contextOf(workout, { loadKg: 30, reps: 10 }, 'Treino livre');
      return [context?.setIndex, context?.setDone];
    };
    expect(last(allDone())).toEqual([2, true]);
    const [first, ...others] = allDone().exercises[PULL.current]!.sets.toReversed();
    const { completedAt: _, ...left } = first!;
    expect(last({ ...allDone(), exercises: allDone().exercises.map((exercise, index) => (index === PULL.current ? { ...exercise, sets: [...others.toReversed(), left] } : exercise)) })).toEqual([2, false]);
  });

  it.each([['stale', 'Nada foi registrado: o treino mudou enquanto eu respondia.'], ['failed', 'Não consegui concluir. Nada foi alterado.']])('a set that the phone told as %s is not shown as logged (DIV-2816)', async (state, notice) => {
    const { gateway } = await train();
    await send('fiz 10');
    await gateway.say(STARTED, { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'session_action', sessionId: 's1', sessionRevision: 7, action: 'log_set', titleKey: 'assistant.workout.setLogged', titleParams: { n: '2' }, meta: 'Puxada na polia', state } as never }, DONE, 'end');
    expect(screen.getByText(notice)).toBeTruthy();
    expect(screen.queryByText(/Série 2 registrada/)).toBeNull();
  });

  describe('a conversation that was had on the phone (DIV-2820)', () => {
    const SET = { type: 'session_action', titleKey: 'assistant.workout.setLogged', titleParams: { n: '2' }, meta: 'Puxada na polia' } as const;
    const REFUSED = [['stale', 'Nada foi registrado: o treino mudou enquanto eu respondia.'], ['failed', 'Não consegui concluir. Nada foi alterado.']] as const;
    const read = (...parts: readonly MessagePart[]) => open(new ScriptedGateway(), { conversationId: 'c1', messages: [{ messageId: 'a1', role: 'assistant', state: 'complete', parts }] });
    const text = (said: string): MessagePart => ({ type: 'text', text: said });

    it.each(REFUSED)('[RF-IA-TREINO-003] C09 the answer does not say that it logged what the phone told as %s', async (state, notice) => {
      await read(text('Vou registrar a série atual.'), text('Registrei a série 2 com 30 kg.'), { ...SET, state });
      expect(screen.getByText(notice)).toBeTruthy();
      expect(screen.getByText('Vou registrar a série atual.')).toBeTruthy();
      expect(screen.queryByText('Registrei a série 2 com 30 kg.')).toBeNull();
    });

    it('also when the text comes after what was asked of the phone', async () => {
      await read({ ...SET, state: 'stale' }, text('Registrei a série 2 com 30 kg.'));
      expect(screen.getByText('Nada foi registrado: o treino mudou enquanto eu respondia.')).toBeTruthy();
      expect(screen.queryByText('Registrei a série 2 com 30 kg.')).toBeNull();
    });

    it('keeps the card of what was saved in the same answer', async () => {
      await read({ type: 'result_card', actionId: 'x', domain: 'health', title: 'Peso registrado', meta: '82 kg' }, text('Registrei o peso e a série 2.'), { ...SET, state: 'stale' });
      expect(screen.getByText('Peso registrado')).toBeTruthy();
      expect(screen.getByText('Nada foi registrado: o treino mudou enquanto eu respondia.')).toBeTruthy();
      expect(screen.queryByText('Registrei o peso e a série 2.')).toBeNull();
    });

    it.each(['proposed', 'applied', 'undone'] as const)('keeps the text of a set that is %s', async (state) => {
      await read(text('Registrei a série 2 com 30 kg.'), { ...SET, state });
      expect(screen.getByText('Registrei a série 2 com 30 kg.')).toBeTruthy();
      expect(screen.getByText(/Série 2 registrada/)).toBeTruthy();
      expect(screen.queryAllByText('Desfeito')).toHaveLength(state === 'undone' ? 1 : 0);
    });

    it('keeps what was said before a confirmation, when the phone refuses after the touch', async () => {
      const card = { type: 'confirmation', pendingActionId: 'p1', level: 'simple', titleKey: 'assistant.workout.discard', details: [], confirmLabelKey: 'assistant.workout.discard', actor: 'Guilherme', state: 'confirmed', expiresAt: '2026-12-31T00:00:00Z' } as MessagePart;
      await read(text('Isso apaga as séries de hoje.'), card, { ...SET, state: 'stale' });
      expect(screen.getByText('Isso apaga as séries de hoje.')).toBeTruthy();
      expect(screen.getByText('Nada foi registrado: o treino mudou enquanto eu respondia.')).toBeTruthy();
    });
  });

  it('tells nothing of the workout outside the workout mode', async () => {
    const { gateway } = await train(PULL, { entered: false });
    await send('oi');
    expect(gateway.requests[0]).not.toHaveProperty('sessionContext');
  });

  it('goes back to what the service has when it does not take the set', async () => {
    const { workouts } = await train();
    workouts.failing = true;
    await touch('Registrar série');
    expect(within(panel()).getByText('Série 2 de 3')).toBeTruthy();
    expect(screen.getByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
  });
});

describe('the rest', () => {
  beforeEach(() => void vi.useFakeTimers());

  it('[RF-IA-TREINO-004] C01 Começa sozinho', async () => {
    const { device } = await train();
    await touch('Registrar série');
    expect(within(panel()).getByText('Depois: série 3 · 30 kg × 10')).toBeTruthy();
    const before = screen.getByRole('timer').textContent;
    await wait(device, 5);
    expect(before).toContain('1:30');
    expect(screen.getByRole('timer').textContent).toContain('1:25');
  });

  it('[RF-IA-TREINO-004] C02 Ajustar e pular', async () => {
    await train();
    await touch('Registrar série');
    await touch('Mais 15 segundos');
    expect(screen.getByRole('timer').textContent).toContain('1:45');
    await touch('Menos 15 segundos');
    expect(screen.getByRole('timer').textContent).toContain('1:30');
    await touch('Pular descanso');
    expect(within(panel()).getByText('Série 3 de 3')).toBeTruthy();
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso', async () => {
    const { device } = await train();
    await touch('Registrar série');
    await wait(device, 90);
    expect([device.pulses, device.restEnds]).toEqual([3, 1]);
    expect(button('Registrar série')).toBeTruthy();
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso: um que acabou longe do painel não avisa atrasado', async () => {
    const endsAt = new FakeDevice().time - 60_000;
    const { device } = await train({ ...PULL, rest: { endsAt, totalSeconds: 90 } });
    expect(button('Registrar série')).toBeTruthy();
    expect([device.pulses, device.restEnds]).toEqual([0, 0]);
  });
});

describe('doubts and other exercises', () => {
  it('[RF-IA-TREINO-005] C01 Como fazer', async () => {
    const { gateway } = await train();
    await touch('Como fazer');
    expect(gateway.requests[0]).toMatchObject({ text: 'Como fazer: Puxada na polia', sessionContext: { exerciseId: 'puxada' } });
    await gateway.say(STARTED, says('Veja o passo a passo.'), { type: 'part.added', messageId: 'a1', partIndex: 1, part: guide() }, DONE, 'end');
    const card = screen.getByRole('region', { name: 'Puxada na polia' });
    for (const text of ['Guia do exercício', 'Dorsal', 'Polia alta', 'Como fazer']) expect(within(card).getByText(text)).toBeTruthy();
    expect(within(card).getAllByRole('listitem')).toHaveLength(3);
    expect(within(card).getByRole('link', { name: 'Abrir exercício' })).toBeTruthy();
    expect(panel()).toBeTruthy();
  });

  it('tells to stop when the person is in pain, with the panel at hand', async () => {
    const { gateway } = await train();
    await send('senti uma dor forte no ombro');
    await gateway.say(STARTED, { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'notice', kind: 'safety', messageKey: 'assistant.workout.pain' } }, DONE, 'end');
    expect(screen.getByText(/^Pare o exercício\./)).toBeTruthy();
    expect(button('Pular').disabled).toBe(false);
  });

  it('[RF-IA-TREINO-006] C02 Ir para outro exercício', async () => {
    const { workouts } = await train();
    await touch('Exercício 3 de 3: Rosca com halteres');
    expect(within(panel()).getByRole('heading', { name: 'Rosca com halteres' })).toBeTruthy();
    expect(within(panel()).getByText('Série 1 de 1')).toBeTruthy();
    expect(workouts.calls).toEqual([]);
  });

  it('[RF-IA-TREINO-006] C03 Pular exercício', async () => {
    const { workouts } = await train();
    await touch('Pular');
    expect(within(panel()).getByRole('heading', { name: 'Rosca com halteres' })).toBeTruthy();
    expect(screen.getByText('Exercício pulado')).toBeTruthy();
    await touch('Desfazer');
    expect(within(panel()).getByRole('heading', { name: 'Puxada na polia' })).toBeTruthy();
    expect(workouts.session?.exercises[1]?.skipped).toBe(false);
  });
});

describe('the end', () => {
  it('[RF-IA-TREINO-007] C01 Todas as séries feitas', async () => {
    await train(allDone());
    expect(within(panel()).getByText('Todas as séries feitas')).toBeTruthy();
    expect(button('Concluir treino')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Registrar série' })).toBeNull();
  });

  it('[RF-IA-TREINO-007] C02 Concluir pelo painel', async () => {
    const { workouts, gateway } = await train(allDone());
    await touch('Concluir treino');
    expect(workouts.calls).toEqual(['finish 2026-12-08T12:31:20.000Z']);
    const card = screen.getByRole('region', { name: 'Puxar 1' });
    expect(within(card).getByText('Treino concluído')).toBeTruthy();
    expect(within(card).getByText('Hoje · 3 exercícios')).toBeTruthy();
    expect([...card.querySelectorAll('dt, dd')].map((each) => each.textContent)).toEqual(['Duração', '58 min', 'Volume', '6.240 kg', 'Séries', '5', 'Recordes', '1']);
    expect(within(card).getByText('Maior carga: 32 kg')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Treino em andamento' })).toBeNull();
    expect(gateway.requests).toEqual([]);
  });

  it('[RF-IA-TREINO-007] C06 Opções de atualizar o treino', async () => {
    await train(allDone());
    await touch('Concluir treino');
    const card = screen.getByRole('region', { name: 'Puxar 1' });
    expect(within(card).getByRole('link', { name: 'Abrir resumo' }).getAttribute('href')).toBe(`/workouts/session/summary?session=${PULL.sessionId}`);
    // The changes of the day are taken there, not here.
    expect(within(card).queryByRole('checkbox')).toBeNull();
  });

  it('[RF-IA-TREINO-007] C05 Sem conexão ao concluir', async () => {
    const { workouts } = await train(allDone());
    workouts.failing = true;
    await touch('Concluir treino');
    // On the web the workout is on the service: nothing was saved, and the panel stays to try again.
    expect(button('Concluir treino').disabled).toBe(false);
    expect(screen.queryByText(/^Treino concluído/)).toBeNull();
    await setOnline(false);
    expect(button('Concluir treino').disabled).toBe(true);
  });

  it('[RF-IA-TREINO-008] C03 Seis horas sem atividade', async () => {
    const { workouts } = await train({ ...PULL, stale: true });
    expect(within(panel()).getByText('Este treino está parado há mais de 6 horas.')).toBeTruthy();
    await touch('Descartar treino');
    expect(workouts.calls).toEqual([]);
    await touch('Cancelar');
    await touch('Concluir com o que foi registrado');
    // It ended with its last set, not hours later.
    expect(workouts.calls).toEqual([`finish ${PULL.lastActivityAt}`]);
  });

  it('discards only after the second touch', async () => {
    const { workouts } = await train({ ...PULL, stale: true });
    await touch('Descartar treino');
    await act(async () => void fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Descartar treino' })));
    expect(workouts.calls).toEqual(['discard']);
    expect(screen.queryByText('Treino em andamento')).toBeNull();
  });
});

describe('no connection and coming back', () => {
  it('[RF-IA-TREINO-008] C01 Sem conexão', async () => {
    await train();
    await setOnline(false);
    expect(field().disabled).toBe(true);
    expect(screen.getByText('Sem conexão. O assistente precisa de internet.')).toBeTruthy();
    expect(panel()).toBeTruthy();
  });

  it('[RF-IA-TREINO-008] C02 Reabrir o app', async () => {
    await train({ ...PULL, current: 2 }, { entered: false });
    expect(screen.getByText('Treino em andamento')).toBeTruthy();
    await touch('Continuar com o assistente');
    expect(within(panel()).getByRole('heading', { name: 'Rosca com halteres' })).toBeTruthy();
  });

  it('[RF-IA-TREINO-008] C04 No web-app', async () => {
    const { workouts } = await train();
    await touch('Registrar série');
    expect(workouts.calls).toEqual(['logSet 1.1']);
    await touch('Pular descanso');
    await setOnline(false);
    expect(within(panel()).getByText('Sem conexão. Não consigo registrar agora.')).toBeTruthy();
    expect(button('Registrar série').disabled).toBe(true);
  });
});
