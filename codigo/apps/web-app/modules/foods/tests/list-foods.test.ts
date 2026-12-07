import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeFoodRepository } from '../src/adapters/outbound/fake-food-repository.ts';
import { createListFoods } from '../src/application/list-foods.ts';
import featureModule from '../src/module.tsx';

describe('remote foods', () => {
  it('caso de uso listFoods ordena por título', async () => {
    const listFoods = createListFoods({
      repository: createFakeFoodRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listFoods()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'foods' }).navItems).toHaveLength(1);
  });
});
