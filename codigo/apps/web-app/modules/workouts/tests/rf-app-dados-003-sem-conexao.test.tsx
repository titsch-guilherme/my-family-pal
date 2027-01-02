// @vitest-environment jsdom
// Without connection and with nothing stored, the screen stayed on the skeleton without saying why (DIV-2804).
import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

const OFFLINE = 'Sem conexão. Tente quando estiver online';
const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

afterEach(() => {
  setOnline(true);
  cleanup();
});

describe('RF-APP-DADOS-003 A conexão volta e a tela se atualiza', () => {
  it.each([
    ['the plan', '/workouts', () => screen.findByRole('list', { name: 'Dias do plano de treino' })],
    ['a workout', '/workouts?workout=w-legs-1', () => button('Ações do treino')],
    ['the exercises', '/workouts/exercises', () => screen.findByRole('searchbox')],
    ['an exercise', '/workouts/exercises/dumbbell-pullover', () => screen.findByRole('heading', { name: /Pullover/, level: 1 })],
    ['the history of an exercise', '/workouts/exercises/dumbbell-pullover/history', () => screen.findByRole('list', { name: 'Sessões' })],
  ])('[RF-APP-DADOS-003] C01 and C02 %s opened without connection and with nothing stored says so, and opens when it returns', async (_name, path, loaded) => {
    setOnline(false);
    await renderWorkouts(path);
    await screen.findAllByText(OFFLINE);
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    setOnline(true);
    await loaded();
    expect(screen.queryByText(OFFLINE)).toBeNull();
  });
});
