// @vitest-environment jsdom
// RF-SAU-PROGRESSO-004 Excluir registro, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

const goal = (state: Parameters<typeof toGoal>[0], goalId: string) => toGoal(state, state.goals.find((g) => g.goalId === goalId)!);

describe('RF-SAU-PROGRESSO-004 Excluir registro', () => {
  it('[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    fireEvent.click(await screen.findByRole('button', { name: /^81,4 kg/ }));
    await screen.findByRole('dialog', { name: 'Registro de 8 dez' });
    await click('Excluir registro');
    const confirm = await screen.findByRole('dialog', { name: 'Excluir o registro de 8 dez?' });
    fireEvent.click(within(confirm).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(goal(state, 'g-weight').currentValue).toBe(81.6));
    expect(await screen.findByText('81,6 kg', { selector: 'dd, dd *' })).toBeTruthy();
    expect(screen.getByText('Registro excluído.')).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-004] C02 Registro inicial', async () => {
    await renderGoals('/goals/g-weight');
    fireEvent.click(await screen.findByRole('button', { name: /^86,0 kg/ }));
    const form = await screen.findByRole('dialog', { name: 'Partida do objetivo · 6 out' });
    expect(within(form).queryByRole('button', { name: 'Excluir registro' })).toBeNull();
    expect(within(form).getByText(/Chegar a 78 kg/)).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-004] C02 Registro inicial: o de outro objetivo da medida corrige-se aqui, e não se exclui', async () => {
    const { gateway } = await renderGoals('/goals');
    const { goalId } = await gateway.createGoal({ memberId: 'm-guilherme', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'Chegar a 75 kg', initialValue: 80.5, targetValue: 75 });
    const own = (await gateway.getProgressHistory({ memberId: 'm-guilherme', goalId })).items.at(-1);
    expect(own).toMatchObject({ value: 80.5, isGoalInitial: true });
    fireEvent.click(await screen.findByRole('link', { name: /Chegar a 78 kg/ }));
    fireEvent.click(await screen.findByRole('button', { name: /^80,5 kg/ }));
    const form = (await screen.findAllByRole('dialog')).at(-1)!;
    expect(within(form).queryByText(/Partida do objetivo/)).toBeNull();
    expect(within(form).queryByRole('button', { name: 'Excluir registro' })).toBeNull();
    expect(within(form).getByRole('button', { name: 'Salvar' })).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-004] C01 quando a exclusão falha, avisa, e o registro continua (DIV-2180)', async () => {
    await renderGoals('/goals/g-weight', { gateway: () => ({ deleteProgressEntry: () => Promise.reject(new Error('no answer')) }) });
    fireEvent.click(await screen.findByRole('button', { name: /^81,4 kg/ }));
    await click('Excluir registro');
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Excluir o registro de 8 dez?' })).getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^81,4 kg/ })).toBeTruthy();
    expect(screen.queryByText('Registro excluído.')).toBeNull();
  });
});
