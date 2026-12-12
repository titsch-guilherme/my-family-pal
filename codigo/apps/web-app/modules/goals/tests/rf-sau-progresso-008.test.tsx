// @vitest-environment jsdom
// RF-SAU-PROGRESSO-008 Gordura corporal estimada pelas dobras, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-PROGRESSO-008 Gordura corporal estimada pelas dobras', () => {
  const threeSkinfolds = async () => {
    await click('Continuar');
    type('Peitoral', '12,0');
    type('Abdominal', '22,5');
    type('Coxa', '15,0');
    await click('Salvar avaliação');
  };

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    await threeSkinfolds();
    type('Idade', '30');
    await click('Calcular e salvar');
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Gordura corporal (%) · estimado')).toBeTruthy();
    expect(screen.getAllByText('14,9%').length).toBeGreaterThan(0);
    expect(state.entries.filter((e) => e.source === 'estimated_from_skinfolds' && e.value === 14.9)).toHaveLength(2);
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou idade', async () => {
    await renderGoals('/measurements/assessment');
    await threeSkinfolds();
    expect(await screen.findByText(/Eles servem só para este cálculo/)).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Masculino' })).toBeTruthy();
    expect(screen.getByLabelText('Idade')).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-008] C03 Dependente', async () => {
    const { state } = await renderGoals('/measurements/assessment?member=m-theo');
    await threeSkinfolds();
    expect(screen.queryByLabelText('Idade')).toBeNull();
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(state.entries.filter((e) => e.memberId === THEO && e.measureId?.startsWith('skinfold'))).toHaveLength(3));
    expect(state.entries.some((e) => e.memberId === THEO && e.source === 'estimated_from_skinfolds')).toBe(false);
  });

  it('[RF-SAU-PROGRESSO-008] C04 Sempre estimado', async () => {
    await renderGoals('/measurements/assessment/a-1');
    expect(await screen.findByText('Gordura corporal (%) · estimado')).toBeTruthy();
    expect(screen.getByText(/É uma estimativa, não um diagnóstico\./)).toBeTruthy();
    expect(screen.getByText('estimado pelas dobras')).toBeTruthy();
    cleanup();
    await renderGoals('/measurements');
    expect(await screen.findByText('14,9% estimado')).toBeTruthy();
  });
});
