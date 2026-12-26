import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GENERATED, render } from '../tooling/generate-catalog-names.ts';

it('the reference names of the catalog follow the requirement artifacts (run tooling/generate-catalog-names.ts)', () => {
  expect(readFileSync(GENERATED, 'utf8')).toBe(render());
});
