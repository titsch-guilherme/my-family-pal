// @vitest-environment jsdom
// RF-SAU-EXECUCAO-008 Salvar ou descartar a sessão e atualizar o treino, on the web-app over the fake gateways.
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { freeToSummarize } from '../src/adapters/outbound/fake-session-gateway.ts';
import { goBack } from './harness.tsx';
import { click, heading, open, settle } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-008 Salvar ou descartar a sessão e atualizar o treino', () => {
  it('[RF-SAU-EXECUCAO-008] C01 Salvar', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    await click('Salvar treino');
    expect(await screen.findByText('Treino salvo. Próximo: Dia 3, Pernas 1.')).toBeTruthy();
    expect(fake.state.session.finished).toHaveLength(1);
    expect(fake.state.session.finished[0]!.options).toMatchObject({ updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: GUILHERME });
    expect(fake.state.session.sessions.has(GUILHERME)).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-008] C01 depois de salvar, uma leitura atrasada não traz "Treino em andamento" de volta', async () => {
    // E2E journey 06 against dev (2026-12-14): the list opened after saving still read the session as active.
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const saved = fake.state.session.sessions.get(GUILHERME)!;
    const read = fake.session.getActiveSession.bind(fake.session);
    let behind = false;
    fake.session.getActiveSession = async (memberId, call) => (behind && memberId === GUILHERME ? saved : read(memberId, call));
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    behind = true;
    await heading('Treinos');
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('Treino em andamento')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-008] C01 depois de salvar, a lista lida antes da projeção é lida de novo', async () => {
    // E2E journey 07 against dev (2026-12-17): the list read right after saving stayed without the new session.
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const list = fake.library.listWorkouts.bind(fake.library);
    let reads = 0;
    fake.library.listWorkouts = async (...args) => {
      reads += 1;
      const items = await list(...args);
      return reads < 2 ? items : items.map((w) => ({ ...w, name: `${w.name} (novo)` }));
    };
    await click('Salvar treino');
    await heading('Treinos');
    await waitFor(() => expect(reads).toBe(1));
    expect((await screen.findAllByText(/\(novo\)/, {}, { timeout: 3000 })).length).toBeGreaterThan(0);
  });

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const option = screen.getByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ }) as HTMLInputElement;
    expect(option.checked).toBe(false);
    expect(screen.getByText('Remada curvada com barra vira Remada baixa no cabo em “Puxar 1”')).toBeTruthy();
    await click(/Atualizar o treino com essas mudanças/, 'checkbox');
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options).toMatchObject({ updateWorkout: true, useTodayLoadsAsTargets: false });
  });

  it('[RF-SAU-EXECUCAO-008] C08 Uma linha para cada mudança', async () => {
    await open('/workouts/session/summary?state=variasMudancas');
    await heading('Treino concluído');
    const lines = [...screen.getByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ }).closest('label')!.querySelectorAll('.mfp-rs-change')].map((x) => x.textContent);
    expect(lines).toEqual(['Remada curvada com barra vira Remada baixa no cabo em “Puxar 1”', 'Prancha entra em “Puxar 1”', 'Pullover com halter · 5 séries']);
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', {
      edit: (f) => {
        const read = f.library.getWorkout.bind(f.library);
        f.library.getWorkout = async (...args) => ({ ...(await read(...args)), updatedAt: new Date(Date.now() + 86_400_000).toISOString() });
      },
    });
    await heading('Treino concluído');
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ })).toBeNull());
    expect(screen.queryByRole('checkbox', { name: /Usar as cargas de hoje/ })).toBeNull();
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options).toMatchObject({ updateWorkout: false, useTodayLoadsAsTargets: false });
    expect(await screen.findByText('Treino salvo. Próximo: Dia 3, Pernas 1.')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: vale a versão do treino, não o relógio do aparelho (DIV-2349)', async () => {
    const option = () => screen.queryByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ });
    /** Opens the summary and waits for the read of the workout, as the option shows until it arrives. */
    const openWith = async (version: number, hoursFromStart: number) => {
      cleanup();
      let read = false;
      await open('/workouts/session/summary?state=resumo', {
        edit: (f) => {
          const session = { ...f.state.session.sessions.get(GUILHERME)!, workoutVersion: 3 };
          f.state.session.sessions.set(GUILHERME, session);
          const updatedAt = new Date(Date.parse(session.startedAt) + hoursFromStart * 3_600_000).toISOString();
          const getWorkout = f.library.getWorkout.bind(f.library);
          f.library.getWorkout = async (...args) => {
            const workout = await getWorkout(...args);
            read = true;
            return { ...workout, updatedAt, version };
          };
        },
      });
      await heading('Treino concluído');
      await waitFor(() => expect(read).toBe(true));
      await act(settle);
    };
    // The device is behind: the workout saved before the start has a later hour, and it is the version the session copied.
    await openWith(3, 1);
    expect(option()).toBeTruthy();
    // Changed by the person and started at once: the service copied the new version, and the read is still the one before.
    await openWith(2, 1);
    expect(option()).toBeTruthy();
    // The device is ahead: the edit has an earlier hour than the start, and it is a newer version.
    await openWith(4, -1);
    expect(option()).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: a edição chega com a opção já marcada', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    await click(/Atualizar o treino com essas mudanças/, 'checkbox');
    fake.state.session.changedLater.add(fake.state.session.sessions.get(GUILHERME)!.sessionId);
    await click('Salvar treino');
    expect(await screen.findByText('Treino salvo. O treino mudou depois que esta sessão começou. Nada foi atualizado.')).toBeTruthy();
    expect(fake.state.session.finished).toHaveLength(1);
    await heading('Treinos');
  });

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: treino livre vira treino novo (RN-SAU-EXECUCAO-006)', async () => {
    const fake = await open('/workouts/session/summary', { edit: (f) => f.state.session.sessions.set(GUILHERME, freeToSummarize()) });
    await heading('Treino concluído');
    expect(screen.queryByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ })).toBeNull();
    const option = screen.getByRole('checkbox', { name: /Salvar como treino novo/ }) as HTMLInputElement;
    expect(option.checked).toBe(false);
    await click(/Salvar como treino novo/, 'checkbox');
    expect((screen.getByRole('textbox', { name: 'Nome do treino' }) as HTMLInputElement).value).toBe('Treino livre');
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options).toMatchObject({ saveAsNewWorkoutName: 'Treino livre', updateWorkout: false });
    const created = (await fake.library.listWorkouts(GUILHERME)).find((w) => w.name === 'Treino livre');
    expect(created).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    expect(((await screen.findByRole('checkbox', { name: 'Usar as cargas de hoje como alvo' })) as HTMLInputElement).checked).toBe(false);
    await click('Usar as cargas de hoje como alvo', 'checkbox');
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options).toMatchObject({ updateWorkout: false, useTodayLoadsAsTargets: true });
  });

  it('[RF-SAU-EXECUCAO-008] C04 Descartar', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    await click('Descartar treino');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar este treino?' });
    expect(within(dialog).getByText('Nada do que você registrou hoje será guardado, e o plano continua no Dia 2.')).toBeTruthy();
    fireDiscard(dialog);
    await waitFor(() => expect(fake.state.session.discarded).toEqual(['s-resumo']));
    expect(fake.state.session.finished).toEqual([]);
    expect(fake.state.session.sessions.has(GUILHERME)).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-008] C04 Descartar: não dá enquanto o treino é salvo, e volta a dar se salvar falhar (DIV-2082)', async () => {
    let fail = () => undefined as void;
    await open('/workouts/session/summary?state=resumo', { edit: (f) => ((f.session as { finishSession: unknown }).finishSession = () => new Promise((_resolve, reject) => (fail = () => reject(new Error('down'))))) });
    await heading('Treino concluído');
    const trash = () => screen.getByRole('button', { name: 'Descartar treino' }) as HTMLButtonElement;
    expect(trash().disabled).toBe(false);
    await click('Salvar treino');
    await waitFor(() => expect(trash().disabled).toBe(true));
    fail();
    await waitFor(() => expect(trash().disabled).toBe(false));
  });

  it('[RF-SAU-EXECUCAO-008] C04 Descartar: dois toques descartam uma vez só', async () => {
    let calls = 0;
    await open('/workouts/session/summary?state=resumo', { edit: (f) => ((f.session as { discardSession: unknown }).discardSession = () => new Promise(() => (calls += 1))) });
    await heading('Treino concluído');
    await click('Descartar treino');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar este treino?' });
    fireDiscard(dialog);
    fireDiscard(dialog);
    await waitFor(() => expect(calls).toBe(1));
  });

  it('[RF-SAU-EXECUCAO-008] C05 Sem séries', async () => {
    await open('/workouts/session/summary?state=semRecorde');
    expect(await heading('Nenhuma série registrada')).toBeTruthy();
    expect(screen.getByText('Este treino não tem séries feitas, então não pode ser salvo. Volte ao treino ou descarte.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Salvar treino' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Descartar treino' }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('RF-SAU-EXECUCAO-008 Falha do serviço', () => {
  it('[RF-SAU-EXECUCAO-008] C04 Descartar, com falha do serviço', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', { edit: (f) => ((f.session as { discardSession: unknown }).discardSession = async () => Promise.reject(new Error('down'))) });
    await heading('Treino concluído');
    await click('Descartar treino');
    fireDiscard(await screen.findByRole('alertdialog', { name: 'Descartar este treino?' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(fake.state.session.sessions.has(GUILHERME)).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-008] C01 Salvar, com falha do serviço', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', { edit: (f) => ((f.session as { finishSession: unknown }).finishSession = async () => Promise.reject(new Error('down'))) });
    await heading('Treino concluído');
    await click('Salvar treino');
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Salvar treino' }) as HTMLButtonElement).disabled).toBe(false);
    expect(fake.state.session.sessions.has(GUILHERME)).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-008] C06 Voltar depois de salvar', async () => {
    await open('/workouts/session?state=ultimo');
    await heading('Tríceps corda');
    await click('Concluir treino');
    await heading('Treino concluído');
    await click('Salvar treino');
    await heading('Treinos');
    // The entry before the list is the session: without one in progress it gives way to the list.
    goBack();
    await settle();
    expect(await heading('Treinos')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Tríceps corda|Treino concluído/ })).toBeNull();
  });
});

function fireDiscard(dialog: HTMLElement) {
  within(dialog).getByRole('button', { name: 'Descartar' }).click();
}
