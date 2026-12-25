import { describe, expect, it } from 'vitest';
import { sameValue } from '../src/core.ts';

describe('sameValue', () => {
  it('ignores the order of the keys and what is undefined, at any depth', () => {
    expect(sameValue([{ id: 'a', sets: [{ reps: 8, loadKg: 40 }] }], [{ sets: [{ loadKg: 40, reps: 8 }], id: 'a', note: undefined }])).toBe(true);
    expect(sameValue(undefined, undefined)).toBe(true);
  });

  it('tells another value, another order of a list, and nothing from null', () => {
    expect(sameValue({ reps: 8 }, { reps: 9 })).toBe(false);
    expect(sameValue(['a', 'b'], ['b', 'a'])).toBe(false);
    expect(sameValue(undefined, null)).toBe(false);
  });
});
