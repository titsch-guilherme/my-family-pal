import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from '../scripts/generate-reference-names.ts';

describe('reference names', () => {
  it('are in sync with the requirement artifacts (run scripts/generate-reference-names.ts)', () => {
    expect(readFileSync(new URL('../src/domain/reference-names.generated.ts', import.meta.url), 'utf8')).toBe(render());
  });
});
