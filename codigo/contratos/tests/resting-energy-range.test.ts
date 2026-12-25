// RF-ALI-MACRO-010 C04 (DEC-1951): the suggested target is prefilled with the resting energy of the health profile, so
// the range it takes is the one the profile takes. A narrower one refused a value the person had already saved.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

type Range = { minimum?: number; maximum?: number };
const load = (path: string) => JSON.parse(readFileSync(new URL(`../${path}.v1.json`, import.meta.url), 'utf8')) as Record<string, any>;
const rangeOf = ({ minimum, maximum }: Range) => ({ minimum, maximum });

it('[RF-ALI-MACRO-010] C04 the suggestion takes every resting energy the health profile takes', () => {
  const suggestion = load('nutrition/queries/CalculateSuggestedMacroTargets').properties.params?.properties.restingKcal as Range;
  const profile = load('health/commands/UpdateHealthProfile').properties.restingEnergyKcal as Range;
  expect(rangeOf(suggestion)).toEqual(rangeOf(profile));
  expect(rangeOf(suggestion)).toEqual({ minimum: 500, maximum: 10_000 });
});
