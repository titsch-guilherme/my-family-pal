// @vitest-environment jsdom
// RF-SAU-EXECUCAO-001 Iniciar sessão guiada, on the web-app over the fake gateways.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, heading, held, open, sessionOf, settle } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-001 Iniciar sessão guiada', () => {
  it('[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano', async () => {
    const fake = await open('/workouts/session?workout=w-pull-1');
    await waitFor(() => expect(sessionOf(fake)).toBeTruthy());
    const session = sessionOf(fake);
    expect(session.workoutId).toBe('w-pull-1');
    expect(await heading(session.exercises[0]!.exerciseName)).toBeTruthy();
    const progress = screen.getByRole('list', { name: 'Exercícios do treino' });
    // One segment per exercise and the summary, the last page.
    expect(within(progress).getAllByRole('button', { name: /^Exercício/ })).toHaveLength(session.exercises.length);
    expect(within(progress).getByRole('button', { name: 'Última página: resumo do treino' })).toBeTruthy();
    expect(within(progress).getByRole('button', { name: `Exercício 1 de ${session.exercises.length}: ${session.exercises[0]!.exerciseName} (atual)` }).getAttribute('aria-current')).toBe('step');
  });

  it('[RF-SAU-EXECUCAO-001] C02 Iniciar outro treino', async () => {
    const fake = await open('/workouts/session?workout=w-legs-1');
    await waitFor(() => expect(sessionOf(fake)?.workoutId).toBe('w-legs-1'));
    const session = sessionOf(fake);
    expect(screen.getByText(session.workoutName!)).toBeTruthy();
    expect(await heading(session.exercises[0]!.exerciseName)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-001] C03 Treino livre', async () => {
    const fake = await open('/workouts/session?workout=free');
    expect(await screen.findByRole('heading', { name: 'Treino livre' })).toBeTruthy();
    expect(sessionOf(fake)).toMatchObject({ workoutId: null, exercises: [] });
    expect(screen.getByText('A sessão começou vazia. Adicione os exercícios na ordem em que for fazer; as séries vêm com a última carga de cada um.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar exercício' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento', async () => {
    const fake = await open('/workouts/session?state=serie&workout=w-legs-1', {
      edit: (f) => {
        (f.library as { getWorkout: unknown }).getWorkout = async () => ({ workoutId: 'w-legs-1', name: 'Pernas 1' });
      },
    });
    const dialog = await screen.findByRole('alertdialog', { name: 'Você já tem um treino em andamento' });
    await waitFor(() => expect(within(dialog).getByText(/descartar e começar Pernas 1\?/)).toBeTruthy());
    expect(within(dialog).getByRole('button', { name: 'Continuar a sessão' })).toBeTruthy();
    await click('Descartar e começar outra');
    await waitFor(() => expect(sessionOf(fake)?.workoutId).toBe('w-legs-1'));
    expect(fake.state.session.discarded).toEqual(['s-serie']);
  });

  it('[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento, com uma série ainda a caminho do serviço', async () => {
    const service = held();
    let starts = 0;
    const fake = await open('/workouts/session?state=serie&workout=w-legs-1', {
      edit: (f) => {
        service.edit(f);
        const session = f.session as { startSession: typeof f.session.startSession };
        // The new session does not start, so only a late answer could put one on the screen.
        session.startSession = async () => (starts++, new Promise<never>(() => {}));
      },
    });
    const workout = sessionOf(fake).workoutName!;
    // Behind the dialog: the change the screen made before the person chose.
    fireEvent.click(await screen.findByRole('button', { name: 'Registrar série', hidden: true }));
    await click('Descartar e começar outra');
    await waitFor(() => expect(starts).toBe(1));
    service.release();
    await settle();
    await settle();
    expect(screen.queryByText(workout)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano, depois de uma falha', async () => {
    let fail = true;
    const fake = await open('/workouts/session?workout=w-pull-1', {
      edit: (f) => {
        const session = f.session as { startSession: typeof f.session.startSession };
        const start = session.startSession.bind(session);
        session.startSession = async (...args) => (fail ? Promise.reject(new TypeError('offline')) : start(...args));
      },
    });
    expect(await screen.findByRole('alert')).toBeTruthy();
    fail = false;
    await click('Tentar de novo');
    await waitFor(() => expect(sessionOf(fake)?.workoutId).toBe('w-pull-1'));
    expect(await heading(sessionOf(fake).exercises[0]!.exerciseName)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano, com a resposta do início perdida', async () => {
    let lost = true;
    const fake = await open('/workouts/session?workout=w-pull-1', {
      edit: (f) => {
        const session = f.session as { startSession: typeof f.session.startSession };
        const start = session.startSession.bind(session);
        session.startSession = async (...args) => {
          const started = await start(...args);
          if (lost) throw new TypeError('the answer did not arrive');
          return started;
        };
      },
    });
    expect(await screen.findByRole('alert')).toBeTruthy();
    lost = false;
    // The service has the session: trying again opens it instead of asking for another one (409).
    await click('Tentar de novo');
    expect(await heading(sessionOf(fake).exercises[0]!.exerciseName)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-001] C05 Abrir o treino sem iniciar', async () => {
    const fake = await open('/workouts?workout=w-pull-1');
    await click(/^Pullover com halter/, 'link');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(sessionOf(fake)).toBeUndefined();
    const table = screen.getByRole('table', { name: 'Séries de Pullover com halter' });
    expect(within(table).getAllByRole('row').slice(1).map((r) => r.textContent)).toEqual(['11412', '21412', '31412', '41410']);
    expect(within(table).queryByRole('textbox')).toBeNull();
    expect(within(table).queryByRole('button')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pausar o treino' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pular exercício' })).toBeNull();
    // Another exercise of the workout can be seen, still without starting.
    await click('Próximo exercício');
    expect(await heading('Rosca direta')).toBeTruthy();
    expect(sessionOf(fake)).toBeUndefined();
    await click('Iniciar treino');
    await waitFor(() => expect(sessionOf(fake)?.workoutId).toBe('w-pull-1'));
    expect(await heading('Barra fixa')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Registrar série' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-001] C06 Tocar num exercício com o treino em andamento', async () => {
    const fake = await open('/workouts/session?state=descanso&workout=w-pull-1&exercise=5');
    expect(await heading('Puxada na polia')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).current).toBe(4));
    expect(sessionOf(fake).sessionId).toBe('s-descanso');
    expect(screen.getByRole('button', { name: 'Pausar o treino' })).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-001] C05 Abrir o treino sem iniciar: voltar do detalhe do exercício traz o mesmo treino', async () => {
    const fake = await open('/workouts/session?workout=w-pull-1&exercise=2');
    expect(await screen.findByRole('button', { name: 'Iniciar treino' })).toBeTruthy();
    await click('Próximo exercício');
    const name = screen.getByRole('heading', { level: 1 }).textContent!;
    await click(name, 'link');
    await click('Voltar', 'link');
    expect(await heading(name)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Iniciar treino' })).toBeTruthy();
    expect(sessionOf(fake)).toBeUndefined();
  });
});
