// Relevance search of the exercise library (ADR-0076, RN-SAU-EXERCICIO-004). The same algorithm is implemented in
// Kotlin (app-android) and Swift (app-ios); `01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/
// buscas-de-referencia.json` is checked by the tests of every implementation, so they keep the same order.
// Pure and dependency free: the web app and servico-saude (and the assistant through it) import it from here.

export interface SearchableExercise {
  readonly exerciseId: string;
  /** Name in the app's language. */
  readonly name: string;
  /** Synonyms in the app's language. */
  readonly synonyms: ReadonlyArray<string>;
  /** One of the curated exercises of the catalog (the first 45, ADR-0076): a little above the imported ones. */
  readonly curated?: boolean;
}

export interface ExerciseSearchOptions {
  /** Exercises the member already used: a little above the others. */
  readonly used?: ReadonlySet<string>;
  /** Locale of the names, for the tie break by name. */
  readonly locale?: string;
}

/** The weights of ADR-0076 item 2, in one place. */
export const EXERCISE_SEARCH = {
  match: { whole: 1, prefix: 0.3, typo: 0.2 },
  field: { first: 3, name: 1, synonym: 2 },
  /** Typos (one letter added, removed or changed) only in typed words with at least this many letters. */
  typoMinLength: 5,
  exact: 100,
  used: 1.5,
  curated: 3,
} as const;

/** Lower case, no accents, whole text. */
export const normalizeText = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** One word: no accents, lower case, letters and digits only, simple plural removed ("Remadas" = "remada"). */
export function searchTerm(word: string): string | null {
  const w = normalizeText(word).replace(/[^\p{L}\p{N}]+/gu, '');
  if (w === '') return null;
  if (w.length > 4 && w.endsWith('es') && !w.endsWith('ses')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

export const searchTerms = (text: string): string[] =>
  text.split(/[^\p{L}\p{N}]+/u).map(searchTerm).filter((w): w is string => w !== null);

/** At most one edit (insert, delete or change of one letter) between a and b. */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** How well a typed word matches a word of the exercise: whole, start of the word, a typo, or not at all. */
export function wordMatch(typed: string, word: string): number {
  const m = EXERCISE_SEARCH.match;
  if (word === typed) return m.whole;
  if (word.startsWith(typed)) return m.prefix;
  if (typed.length >= EXERCISE_SEARCH.typoMinLength && (withinOneEdit(typed, word) || withinOneEdit(typed, word.slice(0, typed.length)))) return m.typo;
  return 0;
}

/** Score of one exercise for the typed words; 0 when a typed word matches nothing (all words are required). */
export function exerciseScore(e: SearchableExercise, typed: ReadonlyArray<string>, query: string, options: ExerciseSearchOptions = {}): number {
  const nameWords = searchTerms(e.name);
  const fields: ReadonlyArray<readonly [ReadonlyArray<string>, number]> = [
    [nameWords.slice(0, 1), EXERCISE_SEARCH.field.first],
    [nameWords.slice(1), EXERCISE_SEARCH.field.name],
    [e.synonyms.flatMap(searchTerms), EXERCISE_SEARCH.field.synonym],
  ];
  let score = 0;
  for (const t of typed) {
    let best = 0;
    for (const [words, weight] of fields) for (const w of words) best = Math.max(best, wordMatch(t, w) * weight);
    if (best === 0) return 0;
    score += best;
  }
  const q = normalizeText(query);
  if ([e.name, ...e.synonyms].some((n) => normalizeText(n) === q)) score += EXERCISE_SEARCH.exact;
  if (options.used?.has(e.exerciseId)) score *= EXERCISE_SEARCH.used;
  if (e.curated) score *= EXERCISE_SEARCH.curated;
  return score;
}

/** The exercises that match the text, best first; ties by name. Empty text returns the list as it is. */
export function searchExercises<T extends SearchableExercise>(all: ReadonlyArray<T>, text: string, options: ExerciseSearchOptions = {}): T[] {
  const typed = searchTerms(text);
  if (typed.length === 0) return [...all];
  return all
    .map((e) => ({ e, s: exerciseScore(e, typed, text, options) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.e.name.localeCompare(b.e.name, options.locale ?? 'pt-BR'))
    .map((x) => x.e);
}
