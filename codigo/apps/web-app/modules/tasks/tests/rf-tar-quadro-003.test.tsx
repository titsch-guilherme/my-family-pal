// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { browserDeviceStore } from '../src/adapters/outbound/browser-device-store.ts';
import { count, createMemoryDevice, group, headings, renderTasks, setViewport, titles } from './harness.tsx';

const openFilter = async () => {
  await group('Guilherme');
  fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
  return screen.findByRole('dialog', { name: 'O que mostrar' });
};
const turnOff = async (...labels: string[]) => {
  const sheet = await openFilter();
  for (const label of labels) fireEvent.click(within(sheet).getByRole('checkbox', { name: label }));
  fireEvent.click(within(sheet).getByRole('button', { name: 'Mostrar tarefas' }));
};
const chip = () => screen.queryByRole('group', { name: 'Filtro ligado' })?.querySelector('.mfp-chip')?.textContent ?? null;

afterEach(() => localStorage.clear());

describe('RF-TAR-QUADRO-003 Filtrar o quadro', () => {
  it('[RF-TAR-QUADRO-003] everything starts on', async () => {
    await renderTasks();
    const sheet = await openFilter();
    const boxes = within(sheet).getAllByRole('checkbox') as HTMLInputElement[];
    expect(boxes.map((b) => b.closest('label')?.textContent)).toEqual(['Concluídas', 'Puladas', 'Pendentes', 'Livres', 'Guilherme (você)', 'Marina', 'Theo', 'Lia']);
    expect(boxes.every((b) => b.checked)).toBe(true);
    expect(chip()).toBeNull();
  });

  it('[RF-TAR-QUADRO-003] C01 the done ones leave the list and the progress stays', async () => {
    await renderTasks();
    await turnOff('Concluídas');
    const lia = await group('Lia');
    await waitFor(() => expect(titles(lia)).toEqual(['Guardar os brinquedos', 'Escovar os dentes']));
    expect(count(lia)).toBe('2 de 4');
    expect(chip()).toBe('Filtro: sem concluídas');
  });

  it('[RF-TAR-QUADRO-003] C02 a member turned off leaves this device only', async () => {
    const { state } = await renderTasks();
    await turnOff('Lia');
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Tarefas de Lia' })).toBeNull());
    expect(chip()).toBe('Filtro: só Guilherme, Marina e Theo');
    cleanup();
    await renderTasks('/tasks', { state, device: createMemoryDevice() });
    expect(await group('Lia')).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-003] C03 the choice is kept on the device and the board says so', async () => {
    await renderTasks('/tasks', { device: browserDeviceStore });
    await turnOff('Puladas');
    await waitFor(() => expect(chip()).toBe('Filtro: sem puladas'));
    cleanup();
    await renderTasks('/tasks', { device: browserDeviceStore });
    const sheet = await openFilter();
    expect((within(sheet).getByRole('checkbox', { name: 'Puladas' }) as HTMLInputElement).checked).toBe(false);
    expect(chip()).toBe('Filtro: sem puladas');
  });

  it('[RF-TAR-QUADRO-003] hides the pending and the open ones, and "Limpar filtros" brings everything back', async () => {
    await renderTasks();
    await turnOff('Pendentes', 'Livres');
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Tarefas livres' })).toBeNull());
    expect(headings(await group('Guilherme'))).not.toContain('Pendentes');
    expect(chip()).toBe('Filtro ligado');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(await screen.findByRole('region', { name: 'Tarefas livres' })).toBeTruthy();
    expect(chip()).toBeNull();
  });

  it('[RF-TAR-QUADRO-003] closing the sheet changes nothing; the filter also holds in the week', async () => {
    await renderTasks();
    const sheet = await openFilter();
    fireEvent.click(within(sheet).getByRole('checkbox', { name: 'Marina' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Fechar' }));
    expect(await group('Marina')).toBeTruthy();
    await turnOff('Marina');
    fireEvent.click(screen.getByRole('button', { name: 'Semana' }));
    const table = await screen.findByRole('table');
    expect(within(table).queryByRole('rowheader', { name: /Marina/ })).toBeNull();
  });

  it('[RF-TAR-QUADRO-003] a dependent has no members to choose', async () => {
    setViewport(390);
    await renderTasks('/tasks', { which: 'dependent' });
    await group('Theo');
    fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    expect(within(await screen.findByRole('dialog', { name: 'O que mostrar' })).getAllByRole('checkbox')).toHaveLength(4);
  });

  it.each(['x', '[]', 'null', '{"kinds":["x"],"memberIds":[1]}'])('[RF-TAR-QUADRO-003] what this version did not write (%s) hides nothing', (value) => {
    localStorage.setItem('mfp.tasks.filter', value);
    expect(browserDeviceStore.filter()).toEqual({ kinds: [], memberIds: [] });
  });
});
