// @vitest-environment jsdom
// RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios durante a sessão, on the web-app over the fakes.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { click, heading, open, sessionOf, type } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios durante a sessão', () => {
  it('[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    const before = sessionOf(fake).exercises[3]!.sets;
    await click('Exercício 1 de 7: Barra fixa (feito)');
    expect(await heading('Barra fixa')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).current).toBe(0));
    expect(sessionOf(fake).exercises[3]!.sets).toEqual(before);
    await click('Exercício 4 de 7: Pullover com halter');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Corrigir série 1' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora', async () => {
    const updateWorkout = vi.fn();
    const fake = await open('/workouts/session?state=serie', { edit: (f) => ((f.library as { updateWorkout: unknown }).updateWorkout = updateWorkout) });
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click(/Trocar só hoje/);
    const sheet = await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    // RN-SAU-TREINO-014: more primary muscles in common, then the same equipment, then the name; without the exercise
    // itself and the ones already in the session.
    expect(within(sheet).getByText('Mesmos músculos · costas e peito')).toBeTruthy();
    // The catalog generated from the free-exercise-db (ADR-0074) brings more exercises with the same muscles and
    // equipment, so the three suggestions are no longer the curated ones; the order rule is checked in exercises.test.
    let first = '';
    await waitFor(() => {
      const titles = within(sheet).getAllByRole('button', { name: /·/ }).map((b) => b.querySelector('.mfp-list-item__title')?.textContent ?? '');
      expect(titles).toHaveLength(3);
      expect(titles).not.toContain('Pullover com halter');
      first = titles[0]!;
    });
    await click(new RegExp(`^${first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    expect(await heading(first)).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]).toMatchObject({ exerciseName: first, swappedFrom: { exerciseName: 'Pullover com halter' } }));
    expect(sessionOf(fake).exercises[3]!.sets).toHaveLength(3);
    expect(updateWorkout).not.toHaveBeenCalled();
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora: buscar outro exercício na própria folha', async () => {
    await open('/workouts/session?state=trocarNaHora');
    const sheet = await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    await click('Buscar outro exercício');
    type('Buscar exercício', 'supino');
    // The search keeps the swap order: Supino inclinado (same equipment as the Pullover) before Supino reto.
    await waitFor(() => {
      const titles = within(sheet).getAllByRole('button', { name: /·/ }).map((b) => b.querySelector('.mfp-list-item__title')?.textContent ?? '');
      expect(titles.indexOf('Supino inclinado com halteres')).toBeGreaterThanOrEqual(0);
      expect(titles.indexOf('Supino inclinado com halteres')).toBeLessThan(titles.indexOf('Supino reto com barra'));
    });
    expect(within(sheet).getByText('Peito · tríceps, ombros · barra')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click('Adicionar exercício depois deste');
    type('Buscar exercício', 'Encolhimento');
    await click(/^Encolhimento com halteres/);
    expect(await heading('Encolhimento com halteres')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[4]).toMatchObject({ exerciseName: 'Encolhimento com halteres', added: true }));
    expect(sessionOf(fake).exercises[4]!.sets).toHaveLength(3);
    expect(sessionOf(fake).exercises).toHaveLength(8);
  });

  it('[RF-SAU-EXECUCAO-005] C04 Pular exercício', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click('Pular exercício');
    expect(await heading('Puxada na polia')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Exercício 4 de 7: Pulado: Pullover com halter' })).toBeTruthy();
    expect(screen.getByText('Exercício 5 de 7 · Pulado: Pullover com halter')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.skipped).toBe(true));
  });
});
