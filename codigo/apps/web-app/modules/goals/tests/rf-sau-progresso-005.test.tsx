// @vitest-environment jsdom
// RF-SAU-PROGRESSO-005 Registrar medida sem objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

const goal = (state: Parameters<typeof toGoal>[0], goalId: string) => toGoal(state, state.goals.find((g) => g.goalId === goalId)!);
const sheet = () => screen.findByRole('dialog');

describe('RF-SAU-PROGRESSO-005 Registrar medida sem objetivo', () => {
  it('[RF-SAU-PROGRESSO-005] C01 Registro só no histórico', async () => {
    const { state } = await renderGoals('/measurements/circumference-waist', { variant: 'noWaistGoal' });
    await click('Registrar cintura');
    const form = await sheet();
    fireEvent.change(within(form).getByLabelText('Cintura'), { target: { value: '89,8' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    await waitFor(() => expect(state.entries.some((e) => e.measureId === 'circumference-waist' && e.value === 89.8)).toBe(true));
    expect(await screen.findByRole('link', { name: 'Criar objetivo de cintura' })).toBeTruthy();
    await click('Agora não');
    expect(screen.queryByRole('link', { name: 'Criar objetivo de cintura' })).toBeNull();
    expect(state.entries.some((e) => e.value === 89.8)).toBe(true);
  });

  it('[RF-SAU-PROGRESSO-005] C02 Objetivo criado depois', async () => {
    const { state } = await renderGoals('/measurements/circumference-waist', { variant: 'noWaistGoal' });
    await click('Criar objetivo de cintura', 'link');
    await waitFor(() => expect((screen.getByLabelText('Valor de partida') as HTMLInputElement).value).toBe('90,5'));
    type('Alvo', '88');
    await click('Criar objetivo');
    await click(/Reduzir a cintura para 88 cm/, 'link');
    const list = await screen.findByRole('list', { name: 'Registros' });
    expect(within(list).getByRole('button', { name: /^92,0 kg|^92,0 cm/ })).toBeTruthy();
    expect(state.goals.find((g) => g.measureId === 'circumference-waist')?.title).toBe('Reduzir a cintura para 88 cm');
  });

  it('[RF-SAU-PROGRESSO-005] C03 Com objetivo ativo da mesma medida', async () => {
    const { state } = await renderGoals('/goals/g-weight', {
      edit: (s) => s.goals.push({ ...s.goals.find((g) => g.goalId === 'g-weight')!, goalId: 'g-weight80', title: 'Chegar a 80 kg', targetValue: 80 }),
    });
    await click('Registrar peso');
    const form = await sheet();
    type('Peso', '81');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    await waitFor(() => expect(goal(state, 'g-weight').currentValue).toBe(81));
    expect(goal(state, 'g-weight80').currentValue).toBe(81);
  });
});
