// Rules of the domain used by the screens: progress (RN-SAU-OBJETIVO-003/-004), body fat estimate
// (RF-SAU-PROGRESSO-008), entry validation (RF-SAU-PROGRESSO-001, -007) and the chart axis of the prototypes.
import { describe, expect, it } from 'vitest';
import { chartAxis, estimateBodyFat, progressOf, validateEntry } from '../src/domain/health.ts';

describe('health domain', () => {
  it('progress from start, current and target, in both directions', () => {
    expect(progressOf(86, 81.4, 78)).toEqual({ direction: 'decrease', percentComplete: 58, remaining: 3.4, targetReached: false });
    expect(progressOf(1200, 2000, 2000)).toMatchObject({ direction: 'increase', percentComplete: 100, remaining: 0, targetReached: true });
    expect(progressOf(86, 77.5, 78).percentComplete).toBe(100);
  });

  it('estimates body fat by Jackson & Pollock and Siri, only for adults', () => {
    expect(estimateBodyFat('jackson-pollock-3-male', [12, 22.5, 15], 'male', 30)).toBe(14.9);
    expect(estimateBodyFat('jackson-pollock-3-male', [12, 22.5, 15], 'male', 15)).toBeNull();
  });

  it('refuses zero, negative, out-of-range skinfolds and future dates', () => {
    expect(validateEntry({ value: 0, date: '2026-12-10' }, '2026-12-10').value).toBe('positive');
    expect(validateEntry({ value: 120, date: '2026-12-10', measureId: 'skinfold-chest' }, '2026-12-10').value).toBe('range');
    expect(validateEntry({ value: 80, date: '2026-12-11' }, '2026-12-10').date).toBe('futureDate');
    expect(validateEntry({ value: 80, date: '2026-12-10' }, '2026-12-10')).toEqual({});
  });

  it('builds the chart axis of the prototypes', () => {
    expect(chartAxis([85.4, 81.4], 78).ticks).toEqual([86, 83, 80, 77]);
    expect(chartAxis([92, 90.5]).ticks.map((t) => Math.round(t * 10) / 10)).toEqual([93, 91.7, 90.3, 89]);
  });
});
