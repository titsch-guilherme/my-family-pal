import { describe, expect, it } from 'vitest';
import { rewardOf, validateReward } from '../src/domain/stars.ts';

describe('cost of a reward', () => {
  const form = (cost: string) => ({ title: 'Filme', icon: null, description: '', cost, memberIds: ['lia'] }) as never;
  it.each([['1000', 1000], ['1.000', 1000], ['1,000', 1000], ['10', 10]])('%s is %d stars', (text, cost) => {
    expect(validateReward(form(text))).toEqual([]);
    expect(rewardOf(form(text), ['lia']).cost).toBe(cost);
  });
  it.each(['0', '1.001', '10.5', '1.00', 'dez', ''])('"%s" is refused', (text) => expect(validateReward(form(text))).toEqual(['cost']));
});
