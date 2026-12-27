// DEC-2011: how the number fields read the thousands separator typed by the person.
import { describe, expect, it } from 'vitest';
import { withoutThousands } from '../src/typed-number.ts';

describe('withoutThousands', () => {
  it.each([
    ['1.500', '1500'],
    ['10.000', '10000'],
    ['1.234.567', '1234567'],
    ['1.500,5', '1500,5'],
    [' 2.000 ', '2000'],
  ])('reads %s as thousands in Portuguese', (typed, read) => {
    expect(withoutThousands(typed, 'pt-BR')).toBe(read);
  });

  it.each([
    ['1,500', '1500'],
    ['1,500.5', '1500.5'],
  ])('reads %s as thousands in English', (typed, read) => {
    expect(withoutThousands(typed, 'en-US')).toBe(read);
  });

  it.each(['1.5', '1.50', '0.500', '1,500', '1500.250', '1.5000', '', 'abc'])('keeps %s as typed in Portuguese', (typed) => {
    expect(withoutThousands(typed, 'pt-BR')).toBe(typed);
  });

  it.each(['1.500', '0,500', '1,5'])('keeps %s as typed in English', (typed) => {
    expect(withoutThousands(typed, 'en-US')).toBe(typed);
  });
});
