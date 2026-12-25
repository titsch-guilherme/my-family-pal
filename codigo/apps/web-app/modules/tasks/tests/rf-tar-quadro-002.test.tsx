// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { count, group, renderTasks, titles } from './harness.tsx';

const go = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));

describe('RF-TAR-QUADRO-002 Navegar entre dias', () => {
  it('[RF-TAR-QUADRO-002] C01 the next day shows what is planned, without the pending of today', async () => {
    const { location } = await renderTasks();
    await go('Próximo');
    expect(await screen.findByText('Amanhã')).toBeTruthy();
    expect(location()).toBe('/tasks?date=2026-12-09');
    await waitFor(async () => expect(titles(await group('Marina'))).toContain('Lavar a louça'));
    const guilherme = await group('Guilherme');
    expect(titles(guilherme)).toEqual(['Café', 'Treinar', 'Fio dental']);
    expect(within(guilherme).getAllByRole('img', { name: 'Ainda não chegou o dia' })).toHaveLength(3);
    expect(within(guilherme).queryByRole('checkbox')).toBeNull();
  });

  it('[RF-TAR-QUADRO-002] C02 a routine that passed blank has no mark and no warning', async () => {
    await renderTasks();
    await go('Anterior');
    expect(await screen.findByText('Ontem')).toBeTruthy();
    const guilherme = await group('Guilherme');
    await waitFor(() => expect(count(guilherme)).toBe('3 de 5'));
    const floss = within(guilherme).getByText('Fio dental').closest('li')!;
    expect(floss.className).toBe('mfp-task-item mfp-task-item--tone-1');
    expect(floss.querySelector('.mfp-task-item__meta')).toBeNull();
    // The parts are hidden on the board of today only.
    expect(within(guilherme).queryByRole('button', { name: /^Manhã/ })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-TAR-QUADRO-002] C03 "Hoje" goes back to today', async () => {
    const { location } = await renderTasks('/tasks?date=2026-12-07');
    await go('Hoje');
    await waitFor(() => expect(location()).toBe('/tasks'));
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain('Levar o lixo'));
  });

  it('[RF-TAR-QUADRO-002] goes up to 12 months back and forth; a date out of reach is today', async () => {
    await renderTasks('/tasks?date=2027-12-08');
    expect(((await screen.findByRole('button', { name: 'Próximo' })) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Anterior' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it.each(['2027-12-09', '2026-02-30', 'x'])('[RF-TAR-QUADRO-002] ?date=%s opens today', async (date) => {
    await renderTasks(`/tasks?date=${date}`);
    expect(titles(await group('Guilherme'))).toContain('Levar o lixo');
  });
});
