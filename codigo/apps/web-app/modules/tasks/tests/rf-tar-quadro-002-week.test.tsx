// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderTasks, setViewport } from './harness.tsx';

const press = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
const items = (element: HTMLElement) => [...element.querySelectorAll('.tk-mini li')].map((li) => li.textContent);

describe('RF-TAR-QUADRO-002 Ver a semana', () => {
  it('[RF-TAR-QUADRO-002] C04 on a wide screen the week starts on Sunday and has the tasks of every member', async () => {
    const { location, calls } = await renderTasks();
    await press('Semana');
    const table = await screen.findByRole('table');
    expect(location()).toBe('/tasks?view=week');
    expect(screen.getByText('6 a 12 de dez.')).toBeTruthy();
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Membros', 'dom6', 'seg7', 'ter8', 'qua9', 'qui10', 'sex11', 'sáb12']);
    expect(within(table).getAllByRole('rowheader').map((th) => th.textContent)).toEqual(['GGuilherme', 'MMarina', 'TTheo', 'LLia']);
    expect(table.querySelector('thead [aria-current="date"]')?.textContent).toBe('ter8');
    const [, , tuesday] = within(within(table).getAllByRole('row')[1]!).getAllByRole('cell');
    expect(items(tuesday!)).toEqual(['Levar o carro à revisão', 'Levar o lixo', 'Consertar a porta', 'Café (feita)', 'Treinar', 'Fio dental']);
    expect(calls.getBoard).toHaveBeenLastCalledWith(expect.objectContaining({ from: '2026-12-06', days: 7, today: '2026-12-08' }), expect.anything());
  });

  it('[RF-TAR-QUADRO-002] C04 on the phone the week shows one member at a time', async () => {
    setViewport(390);
    await renderTasks('/tasks?view=week');
    const today = await screen.findByRole('region', { name: 'Terça-feira, 8' });
    expect(within(today).getByText('1 de 6')).toBeTruthy();
    expect(screen.getAllByRole('region').filter((r) => r.classList.contains('tk-day'))).toHaveLength(7);
    expect(screen.queryByRole('button', { name: 'Todos' })).toBeNull();
    await press('Marina');
    expect(items(screen.getByRole('region', { name: 'Terça-feira, 8' }))).toContain('Lavar o banheiro');
  });

  it('[RF-TAR-QUADRO-002] moves a week at a time and "Hoje" goes back to this one', async () => {
    const { location } = await renderTasks('/tasks?view=week');
    await press('Próximo');
    expect(await screen.findByText('13 a 19 de dez.')).toBeTruthy();
    await press('Hoje');
    expect(await screen.findByText('6 a 12 de dez.')).toBeTruthy();
    expect(location()).toBe('/tasks?view=week');
    expect(screen.queryByRole('button', { name: 'Hoje' })).toBeNull();
    await press('Dia');
    await waitFor(() => expect(location()).toBe('/tasks'));
  });

  it('[RF-TAR-QUADRO-002] a week across two months says both', async () => {
    await renderTasks('/tasks?view=week&date=2026-12-01');
    expect(await screen.findByText('29 de nov. a 5 de dez.')).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-002] the first week of the reach is asked from inside it', async () => {
    const { calls } = await renderTasks('/tasks?view=week&date=2025-12-09');
    await screen.findByRole('table');
    expect(calls.getBoard.mock.calls.at(-1)?.[0]).toMatchObject({ from: '2025-12-14' });
    expect((screen.getByRole('button', { name: 'Anterior' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
