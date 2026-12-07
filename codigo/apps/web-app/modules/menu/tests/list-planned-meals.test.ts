import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakePlannedMealRepository } from '../src/adapters/outbound/fake-planned-meal-repository.ts';
import { createListPlannedMeals } from '../src/application/list-planned-meals.ts';
import featureModule from '../src/module.tsx';

describe('remote menu', () => {
  it('caso de uso listPlannedMeals ordena por título', async () => {
    const listPlannedMeals = createListPlannedMeals({
      repository: createFakePlannedMealRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listPlannedMeals()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'menu' }).navItems).toHaveLength(1);
  });
});
