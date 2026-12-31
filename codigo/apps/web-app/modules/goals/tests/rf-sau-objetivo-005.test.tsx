// @vitest-environment jsdom
// RF-SAU-OBJETIVO-005 Concluir e arquivar objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { openGoalCreatedJustNow, renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-005 Concluir e arquivar objetivo', () => {
  it('[RF-SAU-OBJETIVO-005] C01 Alvo atingido', async () => {
    const { state } = await renderGoals('/goals');
    fireEvent.click((await screen.findByText('Nadar 2 km contínuos')).closest('button')!);
    expect(await screen.findByText('Você chegou a 2.000 m!')).toBeTruthy();
    await click('Agora não');
    expect(state.goals.find((g) => g.goalId === 'g-swim2k')?.status).toBe('active');
    fireEvent.click((await screen.findByText('Nadar 2 km contínuos')).closest('button')!);
    await click('Concluir objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.goalId === 'g-swim2k')?.status).toBe('completed'));
    expect(await screen.findByText('Objetivo concluído.')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-005] C02 Arquivar', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    const entries = state.entries.length;
    await click('Mais ações');
    await click(/^Arquivar/);
    await waitFor(() => expect(state.goals.find((g) => g.goalId === 'g-weight')?.status).toBe('archived'));
    expect(await screen.findByText('Objetivo arquivado.')).toBeTruthy();
    expect(await screen.findByRole('radio', { name: 'Arquivados', checked: true }).catch(() => screen.findByRole('tab', { name: 'Arquivados', selected: true }))).toBeTruthy();
    expect(await screen.findByText('Chegar a 78 kg')).toBeTruthy();
    expect(state.entries.length).toBe(entries);
  });

  it('[RF-SAU-OBJETIVO-005] C02 Arquivar: um objetivo criado há pouco vai para os arquivados', async () => {
    await openGoalCreatedJustNow();
    await click(/^Arquivar/);
    expect(await screen.findByRole('tab', { name: 'Arquivados', selected: true }, { timeout: 3500 })).toBeTruthy();
    expect(await screen.findByRole('link', { name: /Correr 5 km/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Ativos' }));
    await waitFor(() => expect(screen.queryByRole('link', { name: /Correr 5 km/ })).toBeNull());
  });

  it('[RF-SAU-OBJETIVO-005] C03 Reativar', async () => {
    const { state } = await renderGoals('/goals?status=completed');
    await click(/Chegar a 82 kg/, 'link');
    await click('Mais ações');
    await click('Reativar');
    await waitFor(() => expect(state.goals.find((g) => g.title === 'Chegar a 82 kg')?.status).toBe('active'));
    expect(await screen.findByText('Objetivo reativado.')).toBeTruthy();
  });
});
