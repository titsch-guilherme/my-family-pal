// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cell, createMemoryDevice, day, line, renderCalendar, sheet, titles } from './harness.tsx';

const TODAY = /^Terça-feira, 8 de dezembro/;
const choose = async (...names: string[]) => {
  await day(TODAY);
  fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
  const box = await sheet('O que mostrar');
  for (const name of names) fireEvent.click(within(box).getByRole('checkbox', { name: new RegExp(`^${name}`) }));
  fireEvent.click(within(box).getByRole('button', { name: 'Mostrar calendário' }));
};

describe('RF-TAR-CALENDARIO-004 Filtrar o calendário', () => {
  it('[RF-TAR-CALENDARIO-004] C01 only one member on: theirs and the ones of the whole family', async () => {
    const { state } = await renderCalendar();
    await choose('Guilherme', 'Marina', 'Theo');
    await waitFor(async () => expect(titles(await day(TODAY))).toEqual(['Consulta da Lia']));
    expect(await cell(/^5 de dezembro, 1 evento/)).toBeTruthy();
    expect(await cell(/^2 de dezembro, sem eventos/)).toBeTruthy();
    const chip = screen.getByRole('group', { name: 'Filtro ligado' });
    expect(chip.textContent).toContain('Filtro: só Lia');
    fireEvent.click(within(chip).getByRole('button', { name: 'Limpar filtros' }));
    await cell(/^8 de dezembro, 4 eventos/);
    cleanup();
    await renderCalendar('/calendar', { state, device: createMemoryDevice() });
    expect(await cell(/^8 de dezembro, 4 eventos/)).toBeTruthy();
  });
});

describe('RF-TAR-CALENDARIO-006 Ver no calendário o que vem de outros módulos', () => {
  it('[RF-TAR-CALENDARIO-006] C01 only events until somebody turns a layer on', async () => {
    const { calls } = await renderCalendar();
    expect(titles(await day(TODAY))).toHaveLength(4);
    expect(calls.listChores).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    const layers = within(await sheet('O que mostrar')).getByRole('group', { name: 'Também mostrar' });
    const boxes = within(layers).getAllByRole('checkbox') as HTMLInputElement[];
    expect(boxes.map((b) => b.checked)).toEqual([false, false, false]);
    expect(layers.textContent).toMatch(/Tarefas domésticas.*Refeições.*Treinos/);
  });

  it('[RF-TAR-CALENDARIO-006] C02 a chore looks different and opens in the tasks', async () => {
    await renderCalendar();
    await choose('Tarefas domésticas');
    await waitFor(async () => expect(titles(await day(TODAY))).toContain('Lavar o banheiro'));
    const row = line(await day(TODAY), 'Lavar o banheiro');
    expect(row.className).toContain('layer');
    expect(row.textContent).toContain('Tarefa doméstica');
    expect(row.getAttribute('href')).toBe('/tasks?task=s-banheiro%3A2026-12-08');
  });

  it('[RF-TAR-CALENDARIO-006] the meals and the workouts open in their own screens', async () => {
    await renderCalendar();
    await choose('Refeições', 'Treinos');
    await waitFor(async () => expect(titles(await day(TODAY))).toEqual(expect.arrayContaining(['Frango com legumes', 'Puxar 1'])));
    const list = await day(TODAY);
    expect(line(list, 'Frango com legumes').getAttribute('href')).toBe('/menu/meal?date=2026-12-08&meal=lunch');
    expect(line(list, 'Puxar 1').getAttribute('href')).toBe('/workouts');
  });

  it('[RF-TAR-CALENDARIO-006] C03 a dependent sees only their own workouts', async () => {
    const { calls } = await renderCalendar('/calendar', { which: 'dependent' });
    await choose('Treinos');
    await waitFor(() => expect(calls.getWorkoutPlan).toHaveBeenCalled());
    expect(calls.getWorkoutPlan.mock.calls.map(([input]) => input.memberId)).toEqual(['theo']);
    expect(titles(await day(TODAY))).not.toContain('Puxar 1');
  });

  it('[RF-TAR-CALENDARIO-006] C04 a layer that fails says so and the events stay', async () => {
    let fail = true;
    await renderCalendar('/calendar', {
      gateway: {
        listMeals: async ({ weekStart }) => {
          if (fail) throw new Error('down');
          return weekStart === '2026-12-07' ? [{ date: '2026-12-08', meal: 'lunch', name: 'Frango com legumes', memberIds: ['lia'] }] : [];
        },
      },
    });
    await choose('Refeições');
    expect(await screen.findByText('As refeições não carregaram. Os eventos estão completos.')).toBeTruthy();
    expect(titles(await day(TODAY))).toHaveLength(4);
    fail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(async () => expect(titles(await day(TODAY))).toContain('Frango com legumes'));
    expect(screen.queryByText(/^As refeições não carregaram/)).toBeNull();
  });
});
