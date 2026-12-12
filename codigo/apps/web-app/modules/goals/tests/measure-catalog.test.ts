// The measure catalog (ART-MEDIDAS) is copied into the domain by scripts/generate-measure-catalog.mjs.
import { describe, expect, it } from 'vitest';

describe('measure catalog', () => {
  it('src/domain/measure-catalog.generated.ts is up to date with catalogo-de-medidas.json', async () => {
    const generator = (await import('../scripts/generate-measure-catalog.mjs' as string)) as { check: () => { expected: string; actual: string } };
    const { expected, actual } = generator.check();
    expect(actual, 'run: node scripts/generate-measure-catalog.mjs').toBe(expected);
  });
});
