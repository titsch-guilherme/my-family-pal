// @vitest-environment jsdom
// RF-SAU-TREINO-008 — Treinos do dependente pelo responsável.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { canSee } from '../src/domain/members.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-008', () => {
  it('[RF-SAU-TREINO-008] C01 Responsável', async () => {
    await renderWorkouts(`/workouts?member=${THEO}`);
    expect(await screen.findByText(/Você é responsável por ele/)).toBeTruthy();
    const chips = within(screen.getByRole('group', { name: 'De quem são os treinos' }));
    expect(chips.getByRole('link', { name: /Theo/ }).getAttribute('aria-pressed')).toBe('true');
    // The guardian builds and changes the dependent's workouts without approval.
    expect(await screen.findByRole('button', { name: 'Ações do plano de treino' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Corpo todo A/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-008] C01 Responsável: who built the plan, a member or the team (RN-BKO-API-004)', async () => {
    await renderWorkouts(`/workouts?member=${THEO}`);
    expect(await screen.findByText(/montado por Guilherme/)).toBeTruthy();
    cleanup();
    await renderWorkouts(`/workouts?member=${THEO}`, { edit: (f) => (f.state.library.plans = f.state.library.plans.map((p) => ({ ...p, createdBy: 'Equipe My Family Pal' }))) });
    expect(await screen.findByText(/montado por Equipe My Family Pal/)).toBeTruthy();
  });

  // Every active adult of the family is a guardian of its dependents (DIV-015, RN-IDF-MEMBRO-004): an adult member who
  // is not an admin nor flagged as Theo's guardian still opens and manages his workouts.
  it('[RF-SAU-TREINO-008] C02 Membro adulto também é responsável', async () => {
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => {
        f.state.household.viewerMemberId = MARINA;
        f.state.household.members = f.state.household.members.map((m) => (m.memberId === THEO ? { ...m, isGuardianOf: false } : m));
      },
    });
    const chips = within(await screen.findByRole('group', { name: 'De quem são os treinos' }));
    expect(chips.getByRole('link', { name: /Theo/ })).toBeTruthy();
    expect(canSee(await fake.household.getHousehold(), THEO)).toBe(true);
  });

  // Whoever is not responsible for Theo (someone whose household does not hold him) does not see his workouts.
  it('[RF-SAU-TREINO-008] C03 Quem não é responsável', async () => {
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => {
        f.state.household.members = f.state.household.members.filter((m) => m.memberId !== THEO);
      },
    });
    const chips = within(await screen.findByRole('group', { name: 'De quem são os treinos' }));
    expect(chips.queryByRole('link', { name: /Theo/ })).toBeNull();
    expect(canSee(await fake.household.getHousehold(), THEO)).toBe(false);
  });
});
