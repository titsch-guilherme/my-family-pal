// @vitest-environment jsdom
// RF-SAU-EXECUCAO-008 Salvar ou descartar a sessão e atualizar o treino, on the web-app over the fake gateways.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, open } from './session-helpers.ts';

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

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const option = screen.getByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ }) as HTMLInputElement;
    expect(option.checked).toBe(false);
    expect(screen.getByText('Remada curvada com barra vira Remada unilateral com halter em “Puxar 1”')).toBeTruthy();
    await click(/Atualizar o treino com essas mudanças/, 'checkbox');
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options).toMatchObject({ updateWorkout: true, useTodayLoadsAsTargets: false });
  });

  it('[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    expect((screen.getByRole('checkbox', { name: 'Usar as cargas de hoje como alvo' }) as HTMLInputElement).checked).toBe(false);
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

  it('[RF-SAU-EXECUCAO-008] C05 Sem séries', async () => {
    await open('/workouts/session/summary?state=semRecorde');
    expect(await heading('Nenhuma série registrada')).toBeTruthy();
    expect(screen.getByText('Este treino não tem séries feitas, então não pode ser salvo. Volte ao treino ou descarte.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Salvar treino' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Descartar treino' }) as HTMLButtonElement).disabled).toBe(false);
  });
});

function fireDiscard(dialog: HTMLElement) {
  within(dialog).getByRole('button', { name: 'Descartar' }).click();
}
