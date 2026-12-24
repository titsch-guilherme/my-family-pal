import { describe, expect, it } from 'vitest';
import { fitted } from '../src/adapters/outbound/tools/labels.ts';

describe('a line that does not fit on a card', () => {
  it('ends in an ellipsis, between two items when it can', () => {
    expect(fitted('Arroz · Feijão', 20)).toBe('Arroz · Feijão');
    expect(fitted('+ Arroz 100 g · + Feijão 80 g', 24)).toBe('+ Arroz 100 g…');
    expect(fitted('a'.repeat(30), 20)).toBe(`${'a'.repeat(18)}…`);
  });
});
