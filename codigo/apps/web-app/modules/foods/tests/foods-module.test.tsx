// @vitest-environment jsdom
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { calorieSplit, kcalFromMacros, servingToPer100, validateFoodForm, emptyForm } from '../src/domain/food.ts';
import foodsModule from '../src/module.tsx';

describe('foods module', () => {
  it('fulfils the FeatureModule contract', () => {
    expect(assertFeatureModule(foodsModule, { id: 'foods' }).navItems).toHaveLength(1);
  });

  it('calorie split adds up to 100 (RN-ALI-ALIMENTO-016)', () => {
    expect(calorieSplit({ carbsG: 28, proteinG: 2.5, fatG: 0.2 })).toEqual({ carbs: 91, protein: 8, fat: 1 });
    expect(calorieSplit({ carbsG: 0, proteinG: 0, fatG: 0 })).toEqual({ carbs: 0, protein: 0, fat: 0 });
  });

  it('blank calories come from the macros and label servings become per 100', () => {
    expect(kcalFromMacros({ carbsG: 50, proteinG: 8, fatG: 3 })).toBe(259);
    expect(servingToPer100({ kcal: 135, proteinG: 3, carbsG: 20, fatG: 5 }, 30)).toEqual({ kcal: 450, proteinG: 10, carbsG: 66.7, fatG: 16.7 });
  });

  it('rejects a barcode outside 8 to 14 digits', () => {
    const form = { ...emptyForm(), name: 'X', carbsG: '1', proteinG: '1', fatG: '1', barcode: '12ab' };
    expect(validateFoodForm(form).errors.barcode).toBe('barcode');
  });
});
