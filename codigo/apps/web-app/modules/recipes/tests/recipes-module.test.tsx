// @vitest-environment jsdom
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { formInput, groupsOfMeals, mealsOfGroups, perServing, restrictionConflicts, validateForm, EMPTY_FORM } from '../src/domain/recipe.ts';
import recipesModule from '../src/module.tsx';

describe('recipes module', () => {
  it('fulfils the FeatureModule contract', () => {
    expect(assertFeatureModule(recipesModule, { id: 'recipes' }).navItems).toHaveLength(1);
  });

  it('meal groups map to the five meals and back (RN-ALI-RECEITA-002)', () => {
    expect(mealsOfGroups(['snacks', 'breakfast'])).toEqual(['breakfast', 'afternoon_snack', 'late_snack']);
    expect(groupsOfMeals(['dinner'])).toEqual(['lunchAndDinner']);
  });

  it('values per serving are the sum of the ingredients over the servings (RN-ALI-RECEITA-004)', () => {
    expect(perServing([{ values: { kcal: 400, proteinG: 8, carbsG: 4, fatG: 0 } }], 4)).toEqual({ kcal: 100, proteinG: 2, carbsG: 1, fatG: 0 });
  });

  it('the form needs a name, a meal, servings and an ingredient', () => {
    expect(Object.keys(validateForm(EMPTY_FORM)).sort()).toEqual(['ingredients', 'meals', 'name', 'servings']);
    const input = formInput({ ...EMPTY_FORM, name: ' Panqueca ', groups: ['breakfast'], servings: '3', prepMinutes: '', ingredients: [] });
    expect(input).toEqual({ name: 'Panqueca', servings: 3, meals: ['breakfast'], ingredients: [] });
  });

  it('conflicts name the ingredients that bring the allergen', () => {
    const recipe = { allergens: ['milk'], ingredients: [{ name: 'Creme de leite', allergens: ['milk'] }, { name: 'Arroz', allergens: [] }] } as never;
    expect(restrictionConflicts(recipe, ['milk', 'egg'])).toEqual([{ allergen: 'milk', ingredients: ['Creme de leite'] }]);
  });
});
