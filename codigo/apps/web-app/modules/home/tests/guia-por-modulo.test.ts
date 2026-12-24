// Unit cases of the guide per module (RF-INI-PASSOS-004): tabs, steps, counts and when they leave.
import { describe, expect, it } from 'vitest';
import { setupGuide, type GuideFacts } from '../src/domain/setup-guide.ts';

const fresh: GuideFacts = {
  isAdmin: true,
  otherMembers: 0,
  ownConversations: 0,
  assistantLaunched: true,
  nutrition: { adultsWithTargets: 0, adults: 1, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false },
  health: { workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false },
};
const steps = (facts: GuideFacts, tab: string) => setupGuide(facts, false)?.find((t) => t.id === tab)?.steps.map((s) => [s.id, s.count, s.total, s.done]);

describe('RF-INI-PASSOS-004 Guia por módulo', () => {
  it('[RF-INI-PASSOS-004] C01 Um guia por módulo na família nova', () => {
    expect(setupGuide(fresh, false)?.map((t) => [t.id, t.steps.length, t.done])).toEqual([['family', 2, 0], ['nutrition', 4, 0], ['health', 4, 0]]);
    // Only an admin adds members; without the assistant either, there is no Family tab.
    expect(steps({ ...fresh, isAdmin: false }, 'family')).toEqual([['talk-to-assistant', 0, 1, false]]);
    expect(setupGuide({ ...fresh, isAdmin: false, assistantLaunched: false }, false)?.map((t) => t.id)).toEqual(['nutrition', 'health']);
  });
  it('[RF-INI-PASSOS-004] C02 Guia de Alimentação', () => {
    expect(steps({ ...fresh, nutrition: { ...fresh.nutrition!, adultsWithTargets: 1, adults: 2, recipesReady: 4 } }, 'nutrition')).toEqual([
      ['adult-targets', 1, 2, false],
      ['recipes-per-meal', 4, 7, false],
      ['first-menu', 0, 1, false],
      ['first-meal', 0, 1, false],
    ]);
  });
  it('[RF-INI-PASSOS-004] C03 Guia de Saúde', () => {
    expect(steps({ ...fresh, health: { workouts: 3, hasPlan: true, everHadGoal: false, hasProgress: false } }, 'health')).toEqual([
      ['first-workout', 1, 1, true],
      ['workout-plan', 1, 1, true],
      ['first-goal', 0, 1, false],
      ['first-progress', 0, 1, false],
    ]);
  });
  it('[RF-INI-PASSOS-004] C05 Módulo pronto sai do guia', () => {
    const health = { workouts: 1, hasPlan: true, everHadGoal: true, hasProgress: true };
    const nutrition = { adultsWithTargets: 2, adults: 2, recipesReady: 7, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true };
    expect(setupGuide({ ...fresh, health }, false)?.map((t) => t.id)).toEqual(['family', 'nutrition']);
    expect(setupGuide({ ...fresh, health, nutrition, otherMembers: 1, ownConversations: 1 }, false)).toBeNull();
  });
  it('[RF-INI-PASSOS-004] C06 Mesmo guia do cardápio: vale a contagem do serviço, com o cardápio já gerado', () => {
    expect(steps({ ...fresh, nutrition: { ...fresh.nutrition!, recipesReady: 7, everHadMenu: true } }, 'nutrition')?.filter((s) => s[3]).map((s) => s[0])).toEqual(['recipes-per-meal', 'first-menu']);
  });
  it('[RF-INI-PASSOS-003] dispensar esconde o guia inteiro; módulo escondido ou sem resposta não mostra a aba', () => {
    expect(setupGuide(fresh, true)).toBeNull();
    expect(setupGuide({ ...fresh, health: undefined }, false)?.map((t) => t.id)).toEqual(['family', 'nutrition']);
  });
});
