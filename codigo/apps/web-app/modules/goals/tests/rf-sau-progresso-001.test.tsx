// @vitest-environment jsdom
// RF-SAU-PROGRESSO-001 Registrar progresso em um objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, pickDate, type } from './steps.ts';

afterEach(cleanup);

const goal = (state: Parameters<typeof toGoal>[0], goalId: string) => toGoal(state, state.goals.find((g) => g.goalId === goalId)!);
const sheet = () => screen.findByRole('dialog');

describe('RF-SAU-PROGRESSO-001 Registrar progresso em um objetivo', () => {
  it('[RF-SAU-PROGRESSO-001] C01 Registro válido', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = await sheet();
    expect(within(form).getByText('Conta para “Chegar a 78 kg”.')).toBeTruthy();
    type('Peso', '81');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    expect(await screen.findByText('Registro salvo. Faltam 3,0 kg para o alvo.')).toBeTruthy();
    expect(goal(state, 'g-weight')).toMatchObject({ currentValue: 81, percentComplete: 63 });
    expect(state.entries.find((e) => e.value === 81)?.date).toBe(state.today);
  });

  it('[RF-SAU-PROGRESSO-001] C02 Data futura', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    const count = state.entries.length;
    await click('Registrar peso');
    const form = await sheet();
    type('Peso', '81');
    pickDate('Data', '2026-12-11');
    expect(within(form).getByText('A data não pode ser no futuro.')).toBeTruthy();
    expect((within(form).getByRole('button', { name: 'Salvar registro' }) as HTMLButtonElement).disabled).toBe(true);
    expect(state.entries.length).toBe(count);
  });

  it('[RF-SAU-PROGRESSO-001] C03 Valor inválido', async () => {
    await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = await sheet();
    for (const value of ['0', '-2', '']) {
      type('Peso', value);
      expect(within(form).getByText('Informe um valor maior que 0.')).toBeTruthy();
      expect((within(form).getByRole('button', { name: 'Salvar registro' }) as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('[RF-SAU-PROGRESSO-001] C04 Registro em data anterior', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = await sheet();
    type('Peso', '82');
    pickDate('Data', '2026-11-26');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    await waitFor(() => expect(state.entries.some((e) => e.value === 82 && e.date === '2026-11-26')).toBe(true));
    expect(goal(state, 'g-weight').currentValue).toBe(81.4);
    const list = await screen.findByRole('list', { name: 'Registros' });
    await waitFor(() => expect(within(list).getAllByRole('button').map((b) => b.textContent?.slice(0, 7))).toEqual(['81,4 kg', '81,6 kg', '82,0 kg', '82,1 kg', '86,0 kg']));
  });

  it('[RF-SAU-PROGRESSO-001] C05 Alvo atingido', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = await sheet();
    type('Peso', '77,5');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    expect(await screen.findByRole('dialog', { name: 'Você chegou a 78 kg!' })).toBeTruthy();
    await click('Concluir objetivo');
    await waitFor(() => expect(goal(state, 'g-weight').status).toBe('completed'));
  });

  it('[RF-SAU-PROGRESSO-001] C01 quando o registro falha, avisa, e a folha fica com o valor (DIV-2085)', async () => {
    let fails = true;
    const { state } = await renderGoals('/goals/g-weight', { gateway: (real) => ({ recordProgress: async (entry) => (fails ? Promise.reject(new Error('network')) : real.recordProgress(entry)) }) });
    await click('Registrar peso');
    const form = await sheet();
    type('Peso', '81');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect((within(form).getByLabelText('Peso') as HTMLInputElement).value).toBe('81');
    fails = false;
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    expect(await screen.findByText('Registro salvo. Faltam 3,0 kg para o alvo.')).toBeTruthy();
    expect(state.entries.filter((e) => e.value === 81)).toHaveLength(1);
  });
});
