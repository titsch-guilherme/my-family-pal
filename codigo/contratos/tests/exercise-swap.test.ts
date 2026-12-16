// RN-SAU-TREINO-014: the order of the swap suggestions, with the reference swaps every implementation checks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rankSwaps, type SwappableExercise } from '../health/exercise-swap.ts';

type Item = { id: string; status: string; source?: string; name: Record<string, string>; primaryMuscles: string[]; secondaryMuscles: string[]; equipment: string };
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const items = (read('../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json') as { exercises: Item[] }).exercises;
const reference = read('../health/exercise-swap.reference.json') as { cases: { locale: string; source: string; expected: string[] }[] };
const catalog = (locale: string): SwappableExercise[] =>
  items.filter((e) => e.status === 'active').map((e) => ({ exerciseId: e.id, name: e.name[locale]!, primaryMuscles: e.primaryMuscles, secondaryMuscles: e.secondaryMuscles, equipment: e.equipment, curated: e.source === undefined }));

const source: SwappableExercise = { exerciseId: 'src', name: 'Origem', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], equipment: 'barbell' };
const item = (exerciseId: string, over: Partial<SwappableExercise> = {}): SwappableExercise => ({ ...source, exerciseId, name: exerciseId, ...over });
const order = (...list: SwappableExercise[]) => rankSwaps(list, source).map((e) => e.exerciseId);

describe('[RF-SAU-TREINO-014] swap order (RN-SAU-TREINO-014)', () => {
  it.each(reference.cases)('$source ($locale)', (c) => {
    const all = catalog(c.locale);
    const from = all.find((e) => e.exerciseId === c.source)!;
    expect(rankSwaps(all, from, c.locale).slice(0, c.expected.length).map((e) => e.exerciseId)).toEqual(c.expected);
  });

  it('each criterion wins over the next ones', () => {
    expect(order(item('a', { primaryMuscles: ['back'], curated: true }), item('b', { equipment: 'cable', secondaryMuscles: [] }))).toEqual(['b', 'a']);
    expect(order(item('a', { primaryMuscles: ['chest', 'back'], curated: true }), item('b', { equipment: 'cable' }))).toEqual(['b', 'a']);
    expect(order(item('a'), item('b', { equipment: 'cable', secondaryMuscles: [], curated: true }))).toEqual(['b', 'a']);
    expect(order(item('a', { equipment: 'cable' }), item('b', { secondaryMuscles: [] }))).toEqual(['b', 'a']);
    expect(order(item('a', { secondaryMuscles: ['triceps'] }), item('b'))).toEqual(['b', 'a']);
    expect(order(item('b'), item('a'), source)).toEqual(['a', 'b']);
  });
});
