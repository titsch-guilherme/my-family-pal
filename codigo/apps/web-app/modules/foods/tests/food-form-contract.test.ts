import CreateFood from '@mfp/contracts/nutrition/commands/CreateFood.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { emptyForm, validateFoodForm } from '../src/domain/food.ts';

// The body the form builds must pass the CMD-CreateFood contract, or the service answers 400 and the screen only
// shows the generic error. `multipleOf` of the values is checked here because the web module has no Ajv.
const step = (key: 'kcal' | 'proteinG' | 'carbsG' | 'fatG') =>
  (CreateFood.properties.values.properties[key] as { multipleOf: number }).multipleOf;
const isMultiple = (value: number, of: number) => Math.abs(Math.round(value / of) * of - value) < 1e-6;

describe('[RF-ALI-ALIMENTO-005] form body follows CMD-CreateFood', () => {
  it('rounds typed calories to the contract step', () => {
    const { input } = validateFoodForm({ ...emptyForm(), name: 'Iogurte', kcal: '52,25', proteinG: '3,5', carbsG: '4,7', fatG: '3,25' });
    expect(input).toBeDefined();
    for (const key of ['kcal', 'proteinG', 'carbsG', 'fatG'] as const) {
      expect(isMultiple(input!.values[key], step(key)), `${key}=${input!.values[key]}`).toBe(true);
    }
    expect(input!.values.kcal).toBe(52.3);
  });
});
