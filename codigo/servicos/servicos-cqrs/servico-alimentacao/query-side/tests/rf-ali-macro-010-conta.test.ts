import { describe, expect, it } from 'vitest';
import { ageOn, pacesOf, suggestTargets, type SuggestionInput } from '../src/domain/suggested-targets.ts';

// Marina: 35 years, female, 165 cm, 72 kg on 2026-12-12 (RF-ALI-MACRO-010).
const marina: SuggestionInput = { goal: 'lose', activityLevel: 'moderate', pacePercentPerWeek: 0.5, weightKg: 72, heightCm: 165, sex: 'female', birthDate: '1991-03-20', today: '2026-12-12' };
const ok = (input: SuggestionInput) => {
  const r = suggestTargets(input);
  if (!('suggestion' in r)) throw new Error(`missing ${r.missing.join(',')}`);
  return r.suggestion;
};

describe('RF-ALI-MACRO-010 Calcular uma meta sugerida (conta)', () => {
  it('[RF-ALI-MACRO-010] C01 Perder peso', () => {
    expect(ageOn('1991-03-20', '2026-12-12')).toBe(35);
    const s = ok(marina);
    // Estimated expenditure 2,190 kcal (1,415 × 1.55), minus 396 kcal for 0.36 kg a week.
    expect(Math.round((s.bmrKcal * s.factor) / 10) * 10).toBe(2190);
    expect(s.adjustmentKcal).toBe(-396);
    expect(s.kcal).toBe(1800);
    expect(s.percent).toEqual({ carbs: 45, protein: 25, fat: 30 });
    expect([s.carbsG, s.proteinG, s.fatG]).toEqual([203, 113, 60]);
    expect(s.floorApplied).toBe(false);
  });

  it('[RF-ALI-MACRO-010] C04 Gasto em repouso informado', () => {
    const s = ok({ goal: 'maintain', activityLevel: 'moderate', restingKcal: 1750, weightKg: null, heightCm: null, sex: null, birthDate: null, today: '2026-12-12' });
    expect(s.bmrKcal).toBe(1750);
    expect(s.kcal).toBe(2710);
  });

  it('[RF-ALI-MACRO-010] C05 Ritmos aceitos', () => {
    expect(pacesOf('lose')).toEqual([0.5, 0.75, 1]);
    expect(pacesOf('gain')).toEqual([0.5, 0.75, 1]);
    expect(() => suggestTargets({ ...marina, pacePercentPerWeek: 2 })).toThrow();
  });

  it('[RF-ALI-MACRO-010] C06 Manter o peso', () => {
    expect(pacesOf('maintain')).toEqual([]);
    const s = ok({ ...marina, goal: 'maintain', pacePercentPerWeek: undefined });
    expect(s.adjustmentKcal).toBe(0);
    expect(s.kcal).toBe(2190);
    expect(s.percent).toEqual({ carbs: 50, protein: 20, fat: 30 });
  });

  it('[RF-ALI-MACRO-010] C07 Piso de segurança', () => {
    const s = ok({ ...marina, activityLevel: 'sedentary', pacePercentPerWeek: 1, weightKg: 50, heightCm: 150 });
    expect(s.kcal).toBe(1200);
    expect(s.floorApplied).toBe(true);
  });

  it('[RF-ALI-MACRO-010] C08 Falta altura, sexo ou idade', () => {
    expect(suggestTargets({ ...marina, heightCm: null })).toEqual({ missing: ['height'] });
    expect(suggestTargets({ ...marina, heightCm: null, sex: null, birthDate: null, weightKg: null })).toEqual({ missing: ['height', 'weight', 'sex', 'birthDate'] });
  });
});
