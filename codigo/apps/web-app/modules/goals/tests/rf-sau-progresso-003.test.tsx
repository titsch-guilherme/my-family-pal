// @vitest-environment jsdom
// RF-SAU-PROGRESSO-003 Editar registro, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

const goal = (state: Parameters<typeof toGoal>[0], goalId: string) => toGoal(state, state.goals.find((g) => g.goalId === goalId)!);

describe('RF-SAU-PROGRESSO-003 Editar registro', () => {
  it('[RF-SAU-PROGRESSO-003] C01 Correção', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    fireEvent.click(await screen.findByRole('button', { name: /^81,4 kg/ }));
    const form = await screen.findByRole('dialog', { name: 'Registro de 8 dez' });
    type('Peso', '80,8');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(goal(state, 'g-weight').currentValue).toBe(80.8));
    expect(await screen.findByRole('button', { name: /^80,8 kg/ })).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada', async () => {
    await renderGoals('/goals/g-theo-swim', { variant: 'theoViewer' });
    const list = await screen.findByRole('list', { name: 'Registros' });
    expect(within(list).queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText('Você pode registrar o seu progresso. Para corrigir ou excluir um registro, peça ao seu responsável.')).toBeTruthy();
  });
});
