// @vitest-environment jsdom
// RF-SAU-EXECUCAO-016 Marcar a série por tempo com cronômetro ou contagem regressiva, on the web-app over the fake
// gateways (rules in rf-sau-execucao-016-regras.test.ts). C11 (outside the app) is mobile only.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { savedSession } from '../src/adapters/outbound/fake-session-gateway.ts';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import { recordingHttp } from './health-contract.ts';
import { click, heading, open, sessionOf, settle, type } from './session-helpers.ts';

afterEach(cleanup);

const S = 1000;
const pass = (fake: FakeWorkouts, seconds: number) => void (fake.state.household.now += seconds * S);
const timer = (name: string | RegExp) => screen.findByRole('timer', { name });
/** Seconds logged in each set of an exercise; null while it is not done. */
const logged = (fake: FakeWorkouts, exercise: number) => sessionOf(fake).exercises[exercise]!.sets.map((s) => (s.completedAt ? s.durationSeconds : null));
const [RUN, PLANK, SIDE] = [0, 1, 2];

describe('RF-SAU-EXECUCAO-016 Marcar a série por tempo com cronômetro ou contagem regressiva', () => {
  it('[RF-SAU-EXECUCAO-016] C01 Iniciar a contagem regressiva', async () => {
    const fake = await open('/workouts/session?state=contagem');
    await heading('Prancha');
    expect(await screen.findByText(/peso corporal · última vez: 30 s$/)).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Tempo' })).toBeTruthy();
    await click('Iniciar contagem');
    const clock = await timer('Prancha, Prepare-se, 5');
    expect(clock.textContent).toContain('Prancha · 30 s');
    pass(fake, 5);
    expect((await timer('Prancha, Série 1 de 3, 0:30')).textContent).toContain('Alvo: 30 s');
    // From the start again: "Começar agora" skips the preparation.
    await click('Cancelar');
    await click('Iniciar contagem');
    await timer('Prancha, Prepare-se, 5');
    await click('Começar agora');
    await timer('Prancha, Série 1 de 3, 0:30');
  });

  it('[RF-SAU-EXECUCAO-016] C02 Contagem chega ao fim', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo', { edit: (f) => (f.device.permission = 'granted') });
    await timer('Prancha, Série 1 de 3, 0:18');
    pass(fake, 15);
    await timer('Prancha, Série 1 de 3, 0:03');
    await waitFor(() => expect(fake.device.pulses).toBe(1));
    pass(fake, 3);
    // No touch: the set is done with its target and the rest is running.
    const rest = await timer('Descanso: faltam 60 segundos');
    expect(rest.textContent).toContain('Depois: série 2 · 30 s');
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([30, null, null]));
    // The sound of the rest end, with its long tone at zero (RN-SAU-EXECUCAO-013).
    expect(fake.device.sounds).toEqual(['classic:pulse', 'classic:final']);
    expect(fake.device.notices).toEqual(['Tempo! Série 1 de Prancha registrada.']);
    expect(screen.queryByRole('timer', { name: /^Prancha/ })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-016] C02 o fim com outro exercício na tela registra a série e não tira a pessoa de onde está', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo');
    await timer('Prancha, Série 1 de 3, 0:18');
    await click('Exercício anterior');
    await heading('Corrida');
    pass(fake, 20);
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([30, null, null]));
    expect(await heading('Corrida')).toBeTruthy();
    // The rest counts from the zero, 2 s ago.
    expect(sessionOf(fake).rest!.endsAt - fake.state.household.now).toBe(58 * S);
  });

  /** The countdown of "Prancha" running in a superset with "Prancha lateral": its end takes the screen to the other one. */
  const inSuperset = (f: FakeWorkouts) => {
    const s = sessionOf(f);
    f.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map((e, i) => (i === RUN ? e : { ...e, supersetGroup: 1 })) });
  };

  it('[RF-SAU-EXECUCAO-016] C02 o fim com a folha da nota aberta deixa a nota no exercício em que ela foi aberta', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo', { edit: inSuperset });
    await timer('Prancha, Série 1 de 3, 0:18');
    await click('Nota');
    await screen.findByRole('dialog', { name: 'Nota · Prancha' });
    fireEvent.change(screen.getByRole('textbox', { name: /^Nota/ }), { target: { value: 'Cotovelos juntos' } });
    pass(fake, 20);
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([30, null, null]));
    await waitFor(() => expect(sessionOf(fake).current).toBe(SIDE));
    const sheet = screen.getByRole('dialog', { name: 'Nota · Prancha' });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(sessionOf(fake).exercises.map((e) => e.note ?? '')).toEqual(['', 'Cotovelos juntos', '']));
    await heading('Prancha lateral');
  });

  it('[RF-SAU-EXECUCAO-016] C02 o fim com outras folhas abertas: descanso, trocar e adicionar valem para o exercício delas', async () => {
    const names = (fake: FakeWorkouts) => sessionOf(fake).exercises.map((e) => e.exerciseName);
    const during = async (openSheet: () => Promise<unknown>) => {
      const fake = await open('/workouts/session?state=contagemCorrendo', { edit: inSuperset });
      await timer('Prancha, Série 1 de 3, 0:18');
      await openSheet();
      pass(fake, 20);
      await waitFor(() => expect(sessionOf(fake).current).toBe(SIDE));
      return fake;
    };
    const pick = async () => {
      const options = await waitFor(() => {
        const found = within(within(screen.getByRole('dialog')).getAllByRole('list').at(-1)!).getAllByRole('button');
        expect(found.length).toBeGreaterThan(0);
        return found;
      });
      fireEvent.click(options[0]!);
    };

    const rest = await during(() => click(/^Descanso 1:00/));
    await click('Mais 15 segundos');
    await waitFor(() => expect(sessionOf(rest).exercises.map((e) => e.restSeconds)).toEqual([60, 75, 60]));
    cleanup();

    const swapped = await during(() => click('Trocar exercício'));
    expect(screen.getByRole('dialog').textContent).toContain('Prancha');
    await pick();
    // "Prancha" keeps the set the clock logged, and the one that took its place comes right after.
    await waitFor(() => expect(sessionOf(swapped).exercises[PLANK]).toMatchObject({ exerciseName: 'Prancha', replaced: true }));
    expect(names(swapped).at(-1)).toBe('Prancha lateral');
    cleanup();

    const added = await during(() => click('Mais ações do exercício'));
    await click(/^Adicionar exercício depois/);
    await pick();
    await waitFor(() => expect(sessionOf(added).exercises).toHaveLength(4));
    expect([names(added)[PLANK], names(added).at(-1)]).toEqual(['Prancha', 'Prancha lateral']);
  });

  it('[RF-SAU-EXECUCAO-016] C02 o fim da última série com uma folha aberta: o resumo espera ela fechar', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo', {
      edit: (f) => {
        const s = sessionOf(f);
        const completedAt = new Date(f.state.household.now).toISOString();
        f.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map((e, i) => ({ ...e, sets: e.sets.map((x, n) => (i === PLANK && n === 0 ? x : { ...x, completedAt })) })) });
      },
    });
    await timer('Prancha, Série 1 de 3, 0:18');
    await click('Nota');
    fireEvent.change(screen.getByRole('textbox', { name: /^Nota/ }), { target: { value: 'Última série' } });
    pass(fake, 20);
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([30, 30, 30]));
    await settle();
    expect((screen.getByRole('textbox', { name: /^Nota/ }) as HTMLInputElement).value).toBe('Última série');
    await click('Salvar');
    await heading('Treino concluído');
    expect(sessionOf(fake).exercises[PLANK]!.note).toBe('Última série');
  });

  it('[RF-SAU-EXECUCAO-016] C03 Parar antes do fim', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo');
    await timer('Prancha, Série 1 de 3, 0:18');
    pass(fake, 10);
    await timer('Prancha, Série 1 de 3, 0:08');
    await click('Parar e registrar');
    await timer('Descanso: faltam 60 segundos');
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([22, null, null]));
    expect(sessionOf(fake).timer).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-016] C04 Um lado de cada vez', async () => {
    const fake = await open('/workouts/session?state=contagem', { edit: (f) => f.state.session.sessions.forEach((s, k, all) => all.set(k, { ...s, current: SIDE })) });
    await heading('Prancha lateral');
    expect(screen.getByRole('columnheader', { name: 'Tempo por lado' })).toBeTruthy();
    await click('Iniciar contagem');
    await click('Começar agora');
    await screen.findByRole('button', { name: 'Trocar de lado' });
    pass(fake, 30);
    expect((await timer('Prancha lateral, Troque de lado, 5')).textContent).toContain('Prancha lateral · 2º lado · 30 s');
    expect(logged(fake, SIDE)).toEqual([null, null]);
    pass(fake, 5);
    await timer('Prancha lateral, Série 1 de 2, 0:30');
    expect(await screen.findByRole('button', { name: 'Parar e registrar' })).toBeTruthy();
    pass(fake, 30);
    await waitFor(() => expect(logged(fake, SIDE)).toEqual([30, null]));
  });

  it('[RF-SAU-EXECUCAO-016] C05 Registrar com o cronômetro', async () => {
    const fake = await open('/workouts/session?state=cronometro');
    await heading('Corrida');
    await click('Iniciar cronômetro');
    await timer('Corrida, Série 1 de 1, 0:00');
    pass(fake, 23 * 60 + 41);
    await timer('Corrida, Série 1 de 1, 23:41');
    await click('Concluir série');
    await waitFor(() => expect(logged(fake, RUN)).toEqual([1421]));
  });

  it('[RF-SAU-EXECUCAO-016] C06 Cronômetro passa do alvo', async () => {
    const fake = await open('/workouts/session?state=cronometroCorrendo');
    const clock = await timer('Corrida, Série 1 de 1, 12:46');
    expect(clock.textContent).toContain('Alvo: 20:00');
    pass(fake, 7 * 60 + 14);
    await waitFor(() => expect(clock.textContent).toContain('Alvo de 20:00 alcançado'));
    expect(clock.className).toContain('mfp-set-timer--target');
    await waitFor(() => expect(fake.device.pulses).toBe(1));
    pass(fake, 60);
    await timer('Corrida, Série 1 de 1, 21:00');
    expect(fake.device.pulses).toBe(1);
    expect(logged(fake, RUN)).toEqual([null]);
  });

  it('[RF-SAU-EXECUCAO-016] C07 Pausar o relógio da série', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo');
    const clock = await timer('Prancha, Série 1 de 3, 0:18');
    await click('Pausar');
    await timer('Prancha, Série em pausa, 0:18');
    pass(fake, 60);
    // The workout's clock did not stop.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Pausar o treino' }).textContent).toBe('33:14 de treino'));
    expect(clock.textContent).toContain('0:18');
    await click('Retomar');
    await timer('Prancha, Série 1 de 3, 0:18');
    pass(fake, 1);
    await timer('Prancha, Série 1 de 3, 0:17');
  });

  it('[RF-SAU-EXECUCAO-016] C08 a série que o serviço recusou vai com o relógio iniciado depois dela', async () => {
    let refuse = () => {};
    const fake = await open('/workouts/session?state=contagem', {
      edit: (f) => {
        const s = sessionOf(f);
        f.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map((e) => ({ ...e, restSeconds: 0 })) });
        const session = f.session as { -readonly [K in keyof typeof f.session]: (typeof f.session)[K] };
        session.logSet = () => new Promise((_, reject) => (refuse = () => reject(new TypeError('offline'))));
      },
    });
    await heading('Prancha');
    type('Tempo da série 1', '45');
    await click('Registrar série 1');
    await click('Iniciar contagem');
    await timer('Prancha, Prepare-se, 5');
    refuse();
    // Only a draft reaches the service; the clock alone would stay on the device.
    await waitFor(() => expect(fake.state.session.drafts.at(-1)?.exercises[PLANK]!.sets[0]).toMatchObject({ durationSeconds: 45, completedAt: expect.any(String) }));
    await timer('Prancha, Prepare-se, 5');
  });

  it('[RF-SAU-EXECUCAO-016] C08 Cancelar sem registrar', async () => {
    const fake = await open('/workouts/session?state=contagemCorrendo');
    await timer('Prancha, Série 1 de 3, 0:18');
    await click('Cancelar');
    expect(((await screen.findByLabelText('Tempo da série 1')) as HTMLInputElement).value).toBe('30 s');
    expect(screen.queryByRole('timer')).toBeNull();
    expect(await screen.findByRole('button', { name: 'Iniciar contagem' })).toBeTruthy();
    expect(logged(fake, PLANK)).toEqual([null, null, null]);
    expect(fake.state.session.logged).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-016] C09 Digitar o tempo', async () => {
    const fake = await open('/workouts/session?state=contagem');
    await heading('Prancha');
    const field = screen.getByLabelText('Tempo da série 1') as HTMLInputElement;
    // A keyboard with the colon of "1:30".
    expect(field.inputMode).toBe('text');
    type('Tempo da série 1', '1:75');
    await click('Registrar série 1');
    expect(await screen.findByText('Use de 1 segundo a 6 horas.')).toBeTruthy();
    expect(logged(fake, PLANK)).toEqual([null, null, null]);
    type('Tempo da série 1', '45');
    await click('Registrar série 1');
    await waitFor(() => expect(logged(fake, PLANK)).toEqual([45, null, null]));
    const row = within(screen.getByRole('table', { name: 'Séries de Prancha' })).getAllByRole('row')[1]!;
    expect(row.textContent).toContain('45 s');
  });

  it('[RF-SAU-EXECUCAO-016] C09 o resumo de um treino já salvo mostra o tempo de cada série', async () => {
    const at = '2026-12-08T12:50:00Z';
    const { http } = recordingHttp({
      GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
      ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
      GetExercise: { exerciseId: 'plank', name: 'Prancha', primaryMuscles: ['abs'], secondaryMuscles: [], equipment: 'bodyweight', logType: 'duration', timerMode: 'countdown' },
      GetWorkoutSessionSummary: {
        sessionId: 'S-9', memberId: 'm-1', workoutName: 'Core', performedAt: at, durationMinutes: 5, setCount: 2, volumeKg: 0, musclesPrimary: ['abs'], musclesSecondary: [], records: [],
        exercises: [{ exerciseId: 'plank', restSeconds: 60, supersetGroup: null, sets: [{ setIndex: 0, durationSeconds: 45, completedAt: at }, { setIndex: 1, durationSeconds: 90, completedAt: at }] }],
      },
    });
    const saved = await createHttpSessionGateway(http, createHttpHousehold(http)).getSavedSession('S-9');
    await open('/workouts/session/summary?session=S-9', { edit: (f) => f.state.session.saved.set('S-9', saved) });
    await heading('Treino concluído');
    expect(screen.getByText('45 s')).toBeTruthy();
    expect(screen.getByText('1:30')).toBeTruthy();
    expect(screen.queryByText(/repetições/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-016] C09 treino salvo antes de o exercício ser por tempo: as repetições continuam repetições', async () => {
    const completedAt = '2026-12-08T12:50:00Z';
    await open('/workouts/session/summary?session=S-9', {
      edit: (f) => {
        const saved = savedSession('jaSalvo');
        const plank = { exerciseId: 'plank', exerciseName: 'Prancha', logType: 'duration', timerMode: 'countdown', equipment: 'bodyweight', primaryMuscles: ['abs'], secondaryMuscles: [], restSeconds: 60, sets: [{ reps: 12, completedAt }] } as const;
        f.state.session.saved.set('S-9', { ...saved, sessionId: 'S-9', summary: { ...saved.summary, exercises: [{ ...saved.summary.exercises[0]!, ...plank, swappedFrom: null }] } });
      },
    });
    await heading('Treino concluído');
    expect(screen.getByText('12 repetições')).toBeTruthy();
    expect(screen.queryByText('0 s')).toBeNull();
    expect(screen.queryByRole('columnheader', { name: 'Tempo' })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-016] C10 Um relógio de série por vez', async () => {
    const fake = await open('/workouts/session?state=cronometroCorrendo');
    await timer('Corrida, Série 1 de 1, 12:46');
    await click('Próximo exercício');
    await heading('Prancha');
    await click('Iniciar contagem');
    expect(await screen.findByText('Corrida está contando.')).toBeTruthy();
    expect(sessionOf(fake).timer).toMatchObject({ exercise: RUN, mode: 'stopwatch' });
    await click('Ir para Corrida');
    await heading('Corrida');
    await timer('Corrida, Série 1 de 1, 12:46');
  });

  it('[RF-SAU-EXECUCAO-016] C12 App fechado durante a contagem', async () => {
    const fake = await open('/workouts/session?state=cronometro');
    await heading('Corrida');
    await click('Iniciar cronômetro');
    await timer('Corrida, Série 1 de 1, 0:00');
    pass(fake, 5 * 60);
    await timer('Corrida, Série 1 de 1, 5:00');
    cleanup();
    pass(fake, 2 * 60);
    await open('/workouts/session', { fake });
    await timer('Corrida, Série 1 de 1, 7:00');
    pass(fake, 1);
    await timer('Corrida, Série 1 de 1, 7:01');
  });

  it('[RF-SAU-EXECUCAO-016] C13 Leitor de tela', async () => {
    const fake = await open('/workouts/session?state=contagem', {
      edit: (f) => f.state.session.sessions.forEach((s, k, all) => all.set(k, { ...s, exercises: s.exercises.map((e, i) => (i === PLANK ? { ...e, sets: e.sets.map(() => ({ durationSeconds: 60 })) } : e)) })),
    });
    await heading('Prancha');
    const said: string[] = [];
    const note = () => {
      const text = screen.getAllByRole('status').map((x) => x.textContent).filter(Boolean).join('|');
      if (text && text !== said.at(-1)) said.push(text);
    };
    fireEvent.click(await screen.findByRole('button', { name: 'Iniciar contagem' }));
    await timer(/Prepare-se/);
    note();
    fireEvent.click(screen.getByRole('button', { name: 'Começar agora' }));
    // It does not read the digits: the clock itself is silent.
    expect((await timer('Prancha, Série 1 de 3, 1:00')).getAttribute('aria-live')).toBe('off');
    for (let left = 59; left >= 1; left--) {
      pass(fake, 1);
      await waitFor(() => expect(screen.getByRole('timer').getAttribute('aria-label')).toContain(left === 60 ? '1:00' : `0:${String(left).padStart(2, '0')}`), { interval: 20 });
      note();
    }
    pass(fake, 1);
    await timer(/^Descanso/);
    note();
    expect(said).toEqual(['Prepare-se', 'Contagem iniciada: 1:00', 'Metade: faltam 30 s', 'Faltam 10 segundos', 'Tempo! Série 1 de Prancha registrada.']);
  }, 60_000);
});
