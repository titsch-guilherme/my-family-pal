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
});
