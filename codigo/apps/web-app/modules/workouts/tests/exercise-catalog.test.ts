// The base exercise catalog (ART-EXERCICIOS) is copied into the domain by scripts/generate-exercise-catalog.mjs.
import { describe, expect, it } from 'vitest';

describe('exercise catalog', () => {
  it('src/domain/exercises-catalog.generated.ts is up to date with catalogo-de-exercicios.json', async () => {
    const generator = (await import('../scripts/generate-exercise-catalog.mjs' as string)) as { check: () => { expected: string; actual: string } };
    const { expected, actual } = generator.check();
    expect(actual, 'run: node scripts/generate-exercise-catalog.mjs').toBe(expected);
  });
});
