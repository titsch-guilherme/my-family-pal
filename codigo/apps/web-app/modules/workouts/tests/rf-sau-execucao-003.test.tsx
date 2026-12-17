// @vitest-environment jsdom
// RF-SAU-EXECUCAO-003 Ajustar séries durante a sessão, on the web-app over the fake gateways.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const rows = () => within(screen.getByRole('table', { name: 'Séries de Pullover com halter' })).getAllByRole('row').slice(1);

describe('RF-SAU-EXECUCAO-003 Ajustar séries durante a sessão', () => {
  it('[RF-SAU-EXECUCAO-003] C01 Acrescentar série', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Adicionar série');
    await waitFor(() => expect(rows()).toHaveLength(4));
    expect(sessionOf(fake).exercises[3]!.sets[3]).toEqual({ reps: 12, loadKg: 14 });
    // The current set is still the first one: the focus stays where it was.
    expect(document.activeElement?.tagName).not.toBe('INPUT');
  });

  it('[RF-SAU-EXECUCAO-003] C01 Acrescentar série: com todas feitas, o foco vai para a carga da nova', async () => {
    await open('/workouts/session?state=ultimo');
    await heading('Tríceps corda');
    expect(screen.queryByRole('button', { name: 'Remover série' })).toBeNull();
    await click('Adicionar série');
    expect(document.activeElement).toBe(await screen.findByLabelText('Carga da série 4'));
    expect(screen.getByRole('button', { name: 'Remover série' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-003] C02 Remover série', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Remover série');
    await waitFor(() => expect(rows()).toHaveLength(2));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(await screen.findByText('Série 3 removida.')).toBeTruthy();
    await click('Desfazer');
    await waitFor(() => expect(rows()).toHaveLength(3));
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets).toHaveLength(3));
  });

  it('[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho', async () => {
    const updateWorkout = vi.fn();
    const fake = await open('/workouts/session?state=serie', { edit: (f) => ((f.library as { updateWorkout: unknown }).updateWorkout = updateWorkout) });
    await heading('Pullover com halter');
    await click('Adicionar série');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets).toHaveLength(4));
    expect(sessionOf(fake).exercises[3]!.setsChanged).toBe(true);
    expect(updateWorkout).not.toHaveBeenCalled();
    expect(fake.state.session.finished).toEqual([]);
  });
});
