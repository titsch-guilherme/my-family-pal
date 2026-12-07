import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeWorkoutRepository } from '../src/adapters/outbound/fake-workout-repository.ts';
import { createListWorkouts } from '../src/application/list-workouts.ts';
import featureModule from '../src/module.tsx';

describe('remote workouts', () => {
  it('caso de uso listWorkouts ordena por título', async () => {
    const listWorkouts = createListWorkouts({
      repository: createFakeWorkoutRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listWorkouts()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'workouts' }).navItems).toHaveLength(1);
  });
});
