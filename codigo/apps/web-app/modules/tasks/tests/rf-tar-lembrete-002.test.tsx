// @vitest-environment jsdom
// The browser shows no reminder (RN-TAR-LEMBRETE-002): here it is what the form asks the service for.
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { press, renderNew, type } from './harness.tsx';

const reminder = () => screen.queryByRole('checkbox', { name: /^Lembrar na hora marcada/ }) as HTMLInputElement | null;

describe('RF-TAR-LEMBRETE-002 Lembrar de uma tarefa doméstica com hora', () => {
  it('[RF-TAR-LEMBRETE-002] C01 a chore with an hour asks for the reminder by itself', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Levar o lixo');
    expect(reminder()).toBeNull();
    type('Hora', '18:30');
    expect(reminder()?.checked).toBe(true);
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledOnce());
    expect(calls.createChore.mock.calls[0]?.[0]).toMatchObject({ time: new Date(2026, 11, 8, 18, 30).toISOString(), reminder: true });
  });

  it('[RF-TAR-LEMBRETE-002] says who gets it: whoever is responsible or, with the task open, every adult', async () => {
    await renderNew('chore');
    type('Hora', '18:30');
    expect(reminder()?.closest('label')?.textContent).toContain('Só para quem é responsável');
    press('Livre');
    expect(reminder()?.closest('label')?.textContent).toContain('Para todos os adultos');
  });

  it('[RF-TAR-LEMBRETE-002] C05 the form of a routine offers no reminder', async () => {
    const { calls } = await renderNew('routine');
    type('Título', 'Fio dental');
    press('Lia');
    expect(reminder()).toBeNull();
    press('Salvar');
    await waitFor(() => expect(calls.createRoutine).toHaveBeenCalledOnce());
    expect(calls.createRoutine.mock.calls[0]?.[0]).not.toHaveProperty('reminder');
  });
});
