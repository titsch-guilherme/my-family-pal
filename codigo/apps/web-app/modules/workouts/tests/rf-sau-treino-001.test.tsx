// @vitest-environment jsdom
// RF-SAU-TREINO-001 — Lista de treinos do membro.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-household.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-001', () => {
  it('[RF-SAU-TREINO-001] C01 Lista', async () => {
    await renderWorkouts('/workouts');
    const days = within(await screen.findByRole('list', { name: 'Dias do plano' }));
    const push = days.getByText('Empurrar 1').closest('a')!;
    expect(push.textContent).toContain('cerca de 1 h 05');
    expect(push.textContent).toContain('8 exercícios');
    expect(push.textContent).toContain('ontem');
    expect(days.getByText('Puxar 1').closest('a')!.textContent).toContain('há 6 dias');
  });

  it('[RF-SAU-TREINO-001] C02 Sem treinos', async () => {
    await renderWorkouts('/workouts?state=vazio');
    expect(await screen.findByText('Nenhum treino ainda')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Novo treino' })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-001] C03 Outro adulto', async () => {
    await renderWorkouts(`/workouts?member=${MARINA}`, {
      edit: (f) => {
        f.state.library.workouts.set('w-marina', { workoutId: 'w-marina', memberId: MARINA, name: 'Força Marina', exercises: [], estimatedMinutes: 40, estimatedMinutesSource: 'manual', updatedAt: '2026-12-01T10:00:00.000Z' });
      },
    });
    const chips = within(await screen.findByRole('group', { name: 'De quem são os treinos' }));
    expect(chips.getByRole('link', { name: /Marina/ }).getAttribute('aria-pressed')).toBe('true');
    expect(await screen.findByText('Força Marina')).toBeTruthy();
  });
});
