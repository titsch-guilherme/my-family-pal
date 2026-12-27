import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GENERATED, render } from '../tooling/generate-reference-names.ts';

it('the names of the family record follow the requirement artifacts', () => {
  expect(readFileSync(GENERATED, 'utf8')).toBe(render());
});
