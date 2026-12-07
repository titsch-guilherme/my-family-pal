import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeRecipeRepository } from '../src/adapters/outbound/fake-recipe-repository.ts';
import { createListRecipes } from '../src/application/list-recipes.ts';
import featureModule from '../src/module.tsx';

describe('remote recipes', () => {
  it('caso de uso listRecipes ordena por título', async () => {
    const listRecipes = createListRecipes({
      repository: createFakeRecipeRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listRecipes()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'recipes' }).navItems).toHaveLength(1);
  });
});
