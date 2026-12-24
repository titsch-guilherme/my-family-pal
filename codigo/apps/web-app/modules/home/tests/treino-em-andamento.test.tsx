// @vitest-environment jsdom
// What the Home tells the shell about a workout in progress, which the module tour waits for (RN-ONB-MODULOS-002).
import { getWorkoutInProgress, publishWorkoutInProgress } from '@mfp/web-navigation';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { close, openTuesday, renderHome } from './home-harness.tsx';

beforeEach(() => {
  openTuesday();
  publishWorkoutInProgress(null);
});
afterEach(close);

it.each([
  ['treinoEmAndamento', true],
  ['vazio', false],
])('[RF-ONB-MODULOS-007] C02 no estado %s o Início publica %s', async (state, expected) => {
  await renderHome({ state });
  await screen.findByText('Treino de hoje');
  await waitFor(() => expect(getWorkoutInProgress()).toBe(expected));
});
