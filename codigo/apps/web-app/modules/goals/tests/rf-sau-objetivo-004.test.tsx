// @vitest-environment jsdom
// RF-SAU-OBJETIVO-004 Editar objetivo, on the web-app over the fake health gateway.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-004 Editar objetivo', () => {
  it('[RF-SAU-OBJETIVO-004] C01 Alterar alvo', async () => {
    const { state } = await renderGoals('/goals/g-weight/edit');
    const before = state.entries.map((e) => ({ ...e }));
    await screen.findByLabelText('Alvo');
    type('Alvo', '80');
    await click('Salvar');
    await waitFor(() => expect(state.goals.find((g) => g.goalId === 'g-weight')?.targetValue).toBe(80));
    expect(toGoal(state, state.goals.find((g) => g.goalId === 'g-weight')!).percentComplete).toBe(77);
    expect(state.entries).toEqual(before);
    expect(await screen.findByText('77% concluído')).toBeTruthy();
    expect(screen.getByText('Objetivo atualizado.')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-004] C02 Tipo e unidade', async () => {
    await renderGoals('/goals/g-weight/edit');
    const start = (await screen.findByLabelText('Valor de partida')) as HTMLInputElement;
    expect(start.disabled).toBe(true);
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.queryByLabelText('Unidade')).toBeNull();
  });

  it('[RF-SAU-OBJETIVO-004] C01 quando a mudança falha, avisa, e o que foi digitado fica (DIV-2085)', async () => {
    const { state } = await renderGoals('/goals/g-weight/edit', { gateway: () => ({ updateGoal: async () => Promise.reject(new Error('network')) }) });
    await screen.findByLabelText('Alvo');
    type('Alvo', '80');
    await click('Salvar');
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect((screen.getByLabelText('Alvo') as HTMLInputElement).value).toBe('80');
    expect(state.goals.find((g) => g.goalId === 'g-weight')?.targetValue).toBe(78);
  });
});
