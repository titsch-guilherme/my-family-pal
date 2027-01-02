// @vitest-environment jsdom
// RF-SAU-TREINO-014 — Trocar exercício.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-014', () => {
  it('[RF-SAU-TREINO-014] C01 Sugestões de troca', async () => {
    await renderWorkouts('/workouts?workout=w-pull-1');
    fireEvent.click(await button('Ações de Remada curvada com barra'));
    fireEvent.click(await button(/Trocar por outro/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Trocar Remada curvada com barra' }));
    expect(await sheet.findByText(/^Mesmos músculos · costas/i)).toBeTruthy();
    const options = await waitFor(() => { const b = sheet.getAllByRole('button').filter((x) => /Costas/.test(x.textContent ?? '')); expect(b.length).toBeGreaterThan(0); return b; });
    // RN-SAU-TREINO-014, without the exercises Puxar 1 already has: the curated one, then the ones for the back only.
    expect(options[0]!.textContent).toContain('Remada baixa no cabo');
    for (const x of options) expect(x.textContent).toMatch(/Costas ·/);
    expect(options.length).toBeLessThanOrEqual(3);
    expect(sheet.getByRole('link', { name: 'Buscar outro exercício' }).getAttribute('href')).toContain('swap=w-pull-1');
  });

  it('[RF-SAU-TREINO-014] C02 Troca mantém as séries', async () => {
    const fake = await renderWorkouts('/workouts/exercises?swap=w-pull-1:1');
    await screen.findByRole('list', { name: 'Exercícios' });
    // Remada unilateral com halter is already in Puxar 1: it cannot be chosen (RN-SAU-TREINO-014).
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'remada' } });
    await screen.findByRole('radio', { name: 'Escolher Remada baixa no cabo' });
    expect(screen.queryByRole('radio', { name: 'Escolher Remada unilateral com halter' })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Escolher Remada baixa no cabo' }));
    fireEvent.click(await button('Trocar'));
    await waitFor(() => {
      const e = fake.state.library.workouts.get('w-pull-1')!.exercises[1]!;
      expect(e.exerciseId).toBe('seated-cable-row');
      expect(e.sets.map((s) => s.reps)).toEqual([13, 9, 11, 11]);
      expect(e.sets.every((s) => s.loadKg === undefined)).toBe(true);
    });
  });

  it('[RF-SAU-TREINO-014] C03 Buscar na troca um exercício que o treino já tem', async () => {
    const fake = await renderWorkouts('/workouts/exercises?swap=w-pull-1:1');
    await screen.findByRole('list', { name: 'Exercícios' });
    const title = (name: string) => screen.queryAllByRole('radio').find((r) => r.querySelector('.mfp-list-item__title')?.textContent === name);
    // The suggestions, without a name typed, leave it out.
    await screen.findByRole('radio', { name: 'Escolher Remada baixa no cabo' });
    expect(title('Remada unilateral com halter')).toBeUndefined();
    const before = JSON.stringify(fake.state.library.workouts.get('w-pull-1')!.exercises);
    for (const [typed, name] of [['remada unilateral', 'Remada unilateral com halter'], ['remada curvada', 'Remada curvada com barra']] as const) {
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: typed } });
      await waitFor(() => expect(title(name)?.textContent).toBe(`${name}Já está no treino`));
      expect(title(name)!.getAttribute('aria-disabled')).toBe('true');
      expect(screen.queryByRole('radio', { name: `Escolher ${name}` })).toBeNull();
      fireEvent.click(title(name)!);
      expect(title(name)!.getAttribute('aria-checked')).toBe('false');
    }
    expect(JSON.stringify(fake.state.library.workouts.get('w-pull-1')!.exercises)).toBe(before);
  });

  it('[RF-SAU-TREINO-014] C02 a choice that a filter takes off the list is not swapped', async () => {
    await renderWorkouts('/workouts/exercises?swap=w-pull-1:1');
    fireEvent.click(await screen.findByRole('radio', { name: 'Escolher Remada baixa no cabo' }));
    const swap = async () => (await button('Trocar')) as HTMLButtonElement;
    expect((await swap()).disabled).toBe(false);
    fireEvent.click(await button(/^Filtros/));
    const panel = within(await screen.findByRole('dialog', { name: 'Filtros' }));
    fireEvent.click(within(panel.getByRole('group', { name: 'Filtrar por equipamento' })).getByRole('button', { name: /Halteres/ }));
    fireEvent.click(await panel.findByRole('button', { name: /^Ver \d+ exercícios?$/ }));
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'Escolher Remada baixa no cabo' })).toBeNull());
    expect((await swap()).disabled).toBe(true);
  });
});
