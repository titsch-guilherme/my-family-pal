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

  const question = () => screen.queryByRole('alertdialog', { name: 'Descartar o que você mudou?' });
  const openFromGoal = async () => {
    const harness = await renderGoals('/goals/g-weight');
    await click('Mais ações');
    await click(/^Editar/, 'link');
    await screen.findByLabelText('Alvo');
    return harness;
  };

  it('[RF-SAU-OBJETIVO-004] C03 "Voltar" com algo mudado pergunta antes; "Continuar editando" fica, "Descartar" sai sem salvar', async () => {
    const { state } = await renderGoals('/goals/g-weight/edit');
    await screen.findByLabelText('Alvo');
    type('Alvo', '80');
    await click('Voltar');
    expect(question()).toBeTruthy();
    await click('Continuar editando');
    expect(question()).toBeNull();
    expect((screen.getByLabelText('Alvo') as HTMLInputElement).value).toBe('80');
    await click('Voltar');
    await click('Descartar');
    await waitFor(() => expect(screen.queryByLabelText('Alvo')).toBeNull());
    expect(state.goals.find((g) => g.goalId === 'g-weight')?.targetValue).toBe(78);
  });

  it('[RF-SAU-OBJETIVO-004] C03 o voltar do navegador também pergunta, mesmo pela segunda vez', async () => {
    const { back } = await openFromGoal();
    type('Nome do objetivo', 'Outro nome');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Voltar' })).toBeTruthy());
    back();
    await waitFor(() => expect(question()).toBeTruthy());
    await click('Continuar editando');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Outro nome');
    back();
    await waitFor(() => expect(question()).toBeTruthy());
    await click('Descartar');
    await waitFor(() => expect(screen.queryByLabelText('Nome do objetivo')).toBeNull());
  });

  it('[RF-SAU-OBJETIVO-004] C03 sem nada mudado, ou com o valor de antes de volta, sai direto', async () => {
    const { back } = await openFromGoal();
    const name = (screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value;
    expect(screen.getByRole('link', { name: 'Voltar' })).toBeTruthy();
    type('Nome do objetivo', 'Outro nome');
    type('Nome do objetivo', name);
    back();
    await waitFor(() => expect(screen.queryByLabelText('Nome do objetivo')).toBeNull());
    expect(question()).toBeNull();
  });

  it('[RF-SAU-OBJETIVO-004] C03 enquanto salva, "Voltar" espera e não pergunta', async () => {
    const { back } = await renderGoals('/goals/g-weight/edit', { gateway: () => ({ updateGoal: () => new Promise(() => {}) }) });
    await screen.findByLabelText('Alvo');
    type('Alvo', '80');
    await click('Salvar');
    await waitFor(() => expect((screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement).disabled).toBe(true));
    await click('Voltar');
    back();
    expect(question()).toBeNull();
    expect(screen.getByLabelText('Alvo')).toBeTruthy();
  });
});
