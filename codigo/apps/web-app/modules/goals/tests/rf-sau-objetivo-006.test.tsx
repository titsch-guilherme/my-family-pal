// @vitest-environment jsdom
// RF-SAU-OBJETIVO-006 Excluir objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { openGoalCreatedJustNow, renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-006 Excluir objetivo', () => {
  it('[RF-SAU-OBJETIVO-006] C01 Objetivo sem registros além do inicial', async () => {
    const { state } = await renderGoals('/goals/g-waist', { variant: 'waistStartOnly' });
    const start = state.entries.find((e) => e.measureId === 'circumference-waist' && e.date === '2026-12-03')!;
    await click('Mais ações');
    await click('Excluir');
    const dialog = await screen.findByRole('dialog', { name: /Excluir “Reduzir a cintura para 86 cm”/ });
    expect(within(dialog).queryByRole('checkbox')).toBeNull();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(state.goals.some((g) => g.goalId === 'g-waist')).toBe(false));
    expect(await screen.findByText('Objetivo excluído.', undefined, { timeout: 5000 })).toBeTruthy();
    expect(state.entries.some((e) => e.entryId === start.entryId)).toBe(false);
  });

  it('[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    await click('Mais ações');
    await click('Excluir');
    const dialog = await screen.findByRole('dialog', { name: /Excluir “Chegar a 78 kg”/ });
    expect(dialog.textContent).toMatch(/10 registros/);
    expect(within(dialog).getByRole('button', { name: 'Arquivar' })).toBeTruthy();
    const remove = within(dialog).getByRole('button', { name: 'Excluir' }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Entendo que os 10 registros serão apagados' }));
    expect(remove.disabled).toBe(false);
    fireEvent.click(remove);
    await waitFor(() => expect(state.goals.some((g) => g.goalId === 'g-weight')).toBe(false));
  });

  it('[RF-SAU-OBJETIVO-006] C01 um objetivo excluído logo depois de criado não volta à lista', async () => {
    await openGoalCreatedJustNow();
    await click('Excluir');
    const dialog = await screen.findByRole('dialog', { name: /Excluir “Correr 5 km”/ });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByText('Nenhum objetivo ainda', undefined, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Correr 5 km/ })).toBeNull();
  });

  it('[RF-SAU-OBJETIVO-006] C01 excluir na lista: avisa que foi excluído', async () => {
    const { state } = await renderGoals('/goals?state=excluirSimples', { variant: 'waistStartOnly' });
    fireEvent.click(within(await screen.findByRole('dialog', { name: /^Excluir/ })).getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByText('Objetivo excluído.', undefined, { timeout: 5000 })).toBeTruthy();
    expect(state.goals.some((g) => g.goalId === 'g-waist')).toBe(false);
  });

  for (const [where, path] of [['na tela do objetivo', '/goals/g-waist'], ['na lista', '/goals?state=excluirSimples']] as const) {
    it(`[RF-SAU-OBJETIVO-006] C01 excluir ${where}: quando falha, avisa, e o objetivo continua (DIV-2180)`, async () => {
      const { state } = await renderGoals(path, { variant: 'waistStartOnly', gateway: () => ({ deleteGoal: () => Promise.reject(new Error('no answer')) }) });
      if (path === '/goals/g-waist') {
        await click('Mais ações');
        await click('Excluir');
      }
      fireEvent.click(within(await screen.findByRole('dialog', { name: /^Excluir/ })).getByRole('button', { name: 'Excluir' }));
      expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
      expect(state.goals.some((g) => g.goalId === 'g-waist')).toBe(true);
    });
  }

  it('[RF-SAU-OBJETIVO-006] C02 arquivar em vez de excluir: quando falha, avisa (DIV-2180)', async () => {
    await renderGoals('/goals/g-weight', { gateway: () => ({ updateGoal: () => Promise.reject(new Error('no answer')) }) });
    await click('Mais ações');
    await click('Excluir');
    fireEvent.click(within(await screen.findByRole('dialog', { name: /^Excluir/ })).getByRole('button', { name: 'Arquivar' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-006] C02 "Cancelar" vem antes de "Arquivar" e fecha sem mudar nada; tocar fora não fecha (SAU-P-52)', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    const before = structuredClone(state.goals);
    await click('Mais ações');
    await click('Excluir');
    const dialog = await screen.findByRole('dialog', { name: /Excluir “Chegar a 78 kg”/ });
    expect(within(dialog).getAllByRole('button').map((b) => b.textContent)).toEqual(['Cancelar', 'Arquivar', 'Excluir']);
    fireEvent.click(dialog.parentElement!);
    expect(screen.queryByRole('dialog', { name: /^Excluir/ })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog', { name: /^Excluir/ })).toBeNull();
    await click('Mais ações');
    await click('Excluir');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /^Excluir/ })).toBeNull();
    expect(state.goals).toEqual(before);
  });
});
