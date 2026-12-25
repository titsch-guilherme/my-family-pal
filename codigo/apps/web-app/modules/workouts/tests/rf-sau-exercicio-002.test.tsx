// @vitest-environment jsdom
// RF-SAU-EXERCICIO-002 — Detalhe do exercício.
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-EXERCICIO-002', () => {
  it('[RF-SAU-EXERCICIO-002] C01 Detalhe de um exercício base', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover');
    expect(await screen.findByRole('heading', { name: 'Pullover com halter' })).toBeTruthy();
    expect(screen.getByText('Biblioteca do My Family Pal')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Músculos' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Como fazer' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(1);
    expect(screen.getByRole('link', { name: 'Duplicar como exercício da família' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Editar exercício' })).toBeNull();
  });

  it('[RF-SAU-EXERCICIO-002] C02 Atalho para o histórico', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover');
    expect(await screen.findByRole('heading', { name: 'Sua última vez' })).toBeTruthy();
    expect(screen.getByText(/^2 de dezembro · 14 kg × 12, 12, 12 e 10/)).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Ver histórico' }));
    expect(await screen.findByText('Histórico · você')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Recordes' })).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-002] C03 Como o tempo é contado (proposta, 2026-12-24)', async () => {
    await renderWorkouts('/workouts/exercises/plank');
    expect(await screen.findByText('Tempo com contagem regressiva')).toBeTruthy();
    cleanup();
    await renderWorkouts('/workouts/exercises/running');
    expect(await screen.findByText('Distância e tempo (cronômetro)')).toBeTruthy();
  });
});
