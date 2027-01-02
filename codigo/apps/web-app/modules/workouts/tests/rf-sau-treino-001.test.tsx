// @vitest-environment jsdom
// RF-SAU-TREINO-001 — Lista de treinos do membro.
import { onlineManager } from '@tanstack/react-query';
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-household.ts';
import { renderWorkouts } from './harness.tsx';

const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  // The reads wait too: nothing of the family arrives.
  act(() => onlineManager.setOnline(online));
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

afterEach(() => {
  setOnline(true);
  cleanup();
});

describe('RF-SAU-TREINO-001', () => {
  it('[RF-SAU-TREINO-001] C01 Lista', async () => {
    await renderWorkouts('/workouts');
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    const push = days.getByText('Empurrar 1').closest('a')!;
    expect(push.textContent).toContain('cerca de 1 h 05');
    expect(push.textContent).toContain('8 exercícios');
    expect(push.textContent).toContain('ontem');
    expect(days.getByText('Puxar 1').closest('a')!.textContent).toContain('há 6 dias');
  });

  it('[RF-SAU-TREINO-001] C02 Sem treinos', async () => {
    await renderWorkouts('/workouts?state=vazio');
    expect(await screen.findByText('Nenhum treino ainda')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Novo treino' })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-001] C03 Outro adulto', async () => {
    await renderWorkouts(`/workouts?member=${MARINA}`);
    const chips = within(await screen.findByRole('group', { name: 'De quem são os treinos' }));
    expect(chips.getByRole('link', { name: /Marina/ }).getAttribute('aria-pressed')).toBe('true');
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    expect(days.getByText('A — Peito e tríceps')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-001] C04 Abrir sem conexão e sem nada guardado', async () => {
    setOnline(false);
    await renderWorkouts('/workouts');
    expect((await screen.findAllByText('Sem conexão. Tente quando estiver online')).length).toBe(1);
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    // The title and the sections stay in place (SAU-P-63).
    expect(screen.getByRole('heading', { name: 'Treinos', level: 1 })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Biblioteca de exercícios' })).toBeTruthy();
    // Only on a phone: here the connection that returns is enough.
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
    setOnline(true);
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    expect(days.getByText('Empurrar 1')).toBeTruthy();
    expect(screen.queryByText('Sem conexão. Tente quando estiver online')).toBeNull();
  });

  it.each([
    ['/workouts/plans', 'Planos de treino'],
    ['/workouts/exercises', 'Exercícios'],
    ['/workouts/exercises/new', 'Novo exercício da família'],
  ])('[RF-SAU-TREINO-001] C04 %s without connection keeps its title and the way back', async (path, title) => {
    setOnline(false);
    await renderWorkouts(path);
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(title);
    expect(screen.getByRole('link', { name: 'Voltar' })).toBeTruthy();
    expect(screen.getByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
    setOnline(true);
    await waitFor(() => expect(screen.queryByText('Sem conexão. Tente quando estiver online')).toBeNull());
  });
});
