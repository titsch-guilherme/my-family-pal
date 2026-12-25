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

  it.each(['1.5', '1.50', '0.250', '1,500', '1500.250', '1.5000', '', 'abc'])('keeps %s as typed', (typed) => {
    expect(withoutThousands(typed, 'pt-BR')).toBe(typed);
  });

  it('keeps the dot as the decimal separator in English', () => {
    expect(withoutThousands('1.500', 'en-US')).toBe('1.500');
  });
});
