// @vitest-environment jsdom
// RF-SAU-PROGRESSO-007 Registrar uma avaliação corporal, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

const goal = (state: Parameters<typeof toGoal>[0], goalId: string) => toGoal(state, state.goals.find((g) => g.goalId === goalId)!);

describe('RF-SAU-PROGRESSO-007 Registrar uma avaliação corporal', () => {
  const fill = (values: Record<string, string>) => Object.entries(values).forEach(([label, value]) => type(label, value));

  it('[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    expect((await screen.findByRole('radio', { name: /^3 dobras/ }) as HTMLInputElement).checked).toBe(true);
    await click('Continuar');
    expect(screen.getByText('Passo 2 de 2 · 3 dobras (homens)')).toBeTruthy();
    for (const label of ['Peitoral', 'Abdominal', 'Coxa']) expect(screen.getByLabelText(label).closest('.mfp-field')?.textContent).toMatch(/mm.*Dobra/);
    fill({ Peitoral: '12,0', Abdominal: '22,5', Coxa: '15,0' });
    await click('Salvar avaliação');
    type('Idade', '30');
    await click('Calcular e salvar');
    const confirm = await screen.findByRole('dialog');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(state.entries.filter((e) => e.date === state.today && e.measureId?.startsWith('skinfold') && e.assessmentId && e.assessmentId !== 'a-1')).toHaveLength(3));
  });

  it('[RF-SAU-PROGRESSO-007] C02 Avaliação de 7 dobras', async () => {
    await renderGoals('/measurements/assessment');
    await click(/^7 dobras/, 'radio');
    await click('Continuar');
    for (const label of ['Peitoral', 'Axilar média', 'Tríceps', 'Subescapular', 'Abdominal', 'Supra-ilíaca', 'Coxa']) expect(screen.getByLabelText(label)).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-007] C03 Circunferências', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    await click(/^Circunferências completas/, 'radio');
    await click('Continuar');
    await click(/^Mais 4 medidas/);
    expect(screen.getAllByRole('textbox').filter((i) => i.getAttribute('inputmode') === 'decimal')).toHaveLength(16);
    for (const label of ['Antebraço direito', 'Antebraço esquerdo', 'Panturrilha direita', 'Panturrilha esquerda']) expect(screen.getByLabelText(label)).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Cintura' }), { target: { value: '90,0' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Pescoço' }), { target: { value: '39,0' } });
    await click('Salvar avaliação');
    await click('Salvar como avaliação livre');
    const confirm = await screen.findByRole('dialog');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(state.entries.filter((e) => e.date === state.today && e.measureId?.startsWith('circumference'))).toHaveLength(2));
  });

  it('[RF-SAU-PROGRESSO-007] C04 Protocolo incompleto', async () => {
    await renderGoals('/measurements/assessment');
    await click('Continuar');
    fill({ Peitoral: '12,0', Abdominal: '22,5' });
    await click('Salvar avaliação');
    expect(await screen.findByText('Obrigatória no protocolo.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Salvar como avaliação livre' })).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-007] C05 Medida fora do limite', async () => {
    await renderGoals('/measurements/assessment');
    await click('Continuar');
    fill({ Peitoral: '120' });
    expect(screen.getByText('Entre 2 e 80 mm. Confira se a medida está em milímetros.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Salvar avaliação' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('[RF-SAU-PROGRESSO-007] C06 Conta para os objetivos', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    await click(/^Escolher as medidas/, 'radio');
    await click('Continuar');
    fireEvent.click(within(screen.getByRole('group', { name: 'Medidas da avaliação' })).getByRole('button', { name: 'Cintura' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Cintura' }), { target: { value: '92' } });
    await click('Salvar avaliação');
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(goal(state, 'g-waist').currentValue).toBe(92));
  });
});
