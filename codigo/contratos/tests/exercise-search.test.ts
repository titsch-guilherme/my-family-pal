// ADR-0076: the shared relevance search of the exercise library against the reference searches (the same file the
// Android and iOS tests read).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exerciseScore, searchExercises, searchTerm, searchTerms, withinOneEdit, wordMatch, type SearchableExercise } from '../health/exercise-search.ts';

const DIR = '../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/';
type Raw = { id: string; status: string; source?: string; name: Record<string, string>; synonyms: Record<string, string[]> };
const catalog = (JSON.parse(readFileSync(new URL(DIR + 'catalogo-de-exercicios.json', import.meta.url), 'utf8')) as { exercises: Raw[] }).exercises.filter((e) => e.status === 'active');
const reference = JSON.parse(readFileSync(new URL('../health/exercise-search.reference.json', import.meta.url), 'utf8')) as { cases: { locale: string; text: string; expected: string; top: number }[] };
const library = (locale: string): SearchableExercise[] => catalog.map((e) => ({ exerciseId: e.id, name: e.name[locale]!, synonyms: e.synonyms[locale] ?? [], curated: e.source === undefined }));

describe('ADR-0076 busca de exercícios por relevância (RN-SAU-EXERCICIO-004)', () => {
  it.each(reference.cases.map((c) => [c.locale, c.text, c.expected, c.top] as const))('[ADR-0076] %s "%s" traz %s entre os %i primeiros', (locale, text, expected, top) => {
    const found = searchExercises(library(locale), text, { locale }).map((e) => e.exerciseId);
    expect(found.slice(0, top), found.slice(0, 5).join(' | ')).toContain(expected);
  });

  it('[ADR-0076] termos: sem acento, minúsculos, plural simples', () => {
    expect(searchTerm('Remadas')).toBe('remada');
    expect(searchTerm('Elásticos')).toBe('elastico');
    expect(searchTerm('-')).toBeNull();
    expect(searchTerms('Pull-up (barra)')).toEqual(['pull', 'up', 'barra']);
  });

  it('[ADR-0076] palavra inteira > começo de palavra > erro de digitação (só com 5+ letras)', () => {
    expect(wordMatch('supino', 'supino')).toBeGreaterThan(wordMatch('sup', 'supino'));
    expect(wordMatch('sup', 'supino')).toBeGreaterThan(wordMatch('supno', 'supino'));
    expect(wordMatch('supno', 'supino')).toBeGreaterThan(0);
    expect(wordMatch('rsca', 'rosca')).toBe(0);
    expect(withinOneEdit('agachameto', 'agachamento')).toBe(true);
    expect(withinOneEdit('abc', 'axz')).toBe(false);
  });

  it('[ADR-0076] todas as palavras precisam casar; igual à busca em 1º; usados e curados sobem', () => {
    const a = { exerciseId: 'a', name: 'Remada curvada', synonyms: [] };
    const b = { exerciseId: 'b', name: 'Remada baixa', synonyms: ['remada'] };
    expect(exerciseScore(a, ['remada', 'xyz'], 'remada xyz')).toBe(0);
    expect(searchExercises([a, b], 'remada').map((e) => e.exerciseId)).toEqual(['b', 'a']);
    expect(searchExercises([a, { ...b, synonyms: [] }], 'remada', { used: new Set(['b']) }).map((e) => e.exerciseId)).toEqual(['b', 'a']);
    expect(searchExercises([{ ...a, curated: true }, { ...b, synonyms: [] }], 'remada').map((e) => e.exerciseId)).toEqual(['a', 'b']);
    expect(searchExercises([a, b], '  ')).toEqual([a, b]);
  });
});
