import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeGoalRepository } from '../src/adapters/outbound/fake-goal-repository.ts';
import { createListGoals } from '../src/application/list-goals.ts';
import featureModule from '../src/module.tsx';

describe('remote goals', () => {
  it('caso de uso listGoals ordena por título', async () => {
    const listGoals = createListGoals({
      repository: createFakeGoalRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listGoals()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'goals' }).navItems).toHaveLength(1);
  });
});
