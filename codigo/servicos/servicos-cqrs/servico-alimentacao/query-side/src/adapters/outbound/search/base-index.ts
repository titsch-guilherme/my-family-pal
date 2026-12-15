// Name index of the base food catalog (ADR-0074 item 5, ADR-0075): a MiniSearch index built from the load artifact when
// the query Lambda is packaged (`scripts/build.ts`) and loaded into memory by the Lambda on the first search. It answers
// which items match a search and in which order (relevance, ADR-0075); the item itself comes from DynamoDB, where the
// load (and, later, the backoffice) keeps it.
import { gunzipSync } from 'node:zlib';
import MiniSearch, { type SearchOptions } from 'minisearch';
import { normalize } from '../../../domain/food-view.ts';
import type { BaseSearch } from '../../../ports/read-model.ts';

export interface IndexedFood {
  readonly foodId: string;
  readonly name: string;
  readonly brand?: string | null;
  readonly category: string | null;
  readonly active: boolean;
}

/** Items of the artifact `alimentos-base.jsonl.gz` (one JSON object per line). */
export const readArtifact = (gz: Buffer): IndexedFood[] =>
  gunzipSync(gz)
    .toString('utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => JSON.parse(l) as IndexedFood);

/** Format of the serialized index; a file of another version is refused instead of searched wrongly. */
export const INDEX_FORMAT = 1;  // rows: [foodId, category, weight]

/**
 * Relevance rules (ADR-0075, option G with the rules of option B). Kept in one place: the reference searches in
 * `tests/busca-relevancia.test.ts` fail when a change here makes the order worse.
 */
export const RELEVANCE = {
  /** A word in the first comma part of the name ("Butter, salted") weighs most; in the first two ("Oil, olive, …", the
   * USDA's inverted names) a little less; anywhere else in the name, 1. */
  firstBoost: 4,
  headBoost: 2,
  /** A typed word that is only the start of a word ("egg" in "Eggplant") or a typo weighs less than the whole word. */
  prefixWeight: 0.3,
  fuzzyWeight: 0.2,
  /** Typos are tolerated only in words longer than this (short words would match too much). */
  fuzzyMinLength: 5,
  fuzzyDistance: 0.2,
  /** Ready meals, baby food, fast food and restaurant dishes go down the list, they do not disappear. */
  categoryWeight: { 'prepared-meals': 0.35, 'sweets-and-desserts': 0.7, snacks: 0.7 } as Readonly<Record<string, number>>,
  /** The basic form of a food ("Bananas, raw", "Milk, whole") goes up a little. */
  basicForm: /\b(raw|whole|fresh|plain)\b/i,
  basicWeight: 1.15,
} as const;

/** One word of a name or a search: no accents, lower case, simple English plural removed ("Bananas" = "banana"). */
export function searchTerm(word: string): string | null {
  const w = normalize(word).replace(/[^\p{L}\p{N}]+/gu, '');
  if (w === '') return null;
  if (w.length > 4 && w.endsWith('es') && !w.endsWith('ses')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

/** The head of a name: its first two comma parts ("Oil, olive, salad or cooking" -> "Oil olive"). */
export const nameHead = (name: string): string => name.split(',').slice(0, 2).join(' ');

const FIELDS = ['first', 'head', 'name', 'brand'];
const OPTIONS = {
  fields: FIELDS,
  storeFields: [],
  processTerm: (t: string) => searchTerm(t),
};

type Row = readonly [foodId: string, category: string | null, weight: number];

const weightOf = (i: IndexedFood): number =>
  (RELEVANCE.categoryWeight[i.category ?? ''] ?? 1) * (RELEVANCE.basicForm.test(i.name) ? RELEVANCE.basicWeight : 1);

/** Builds the serialized index (JSON) of the active items. Rows are sorted by normalized name: browsing shows that order. */
export function buildIndex(items: ReadonlyArray<IndexedFood>): { json: string; count: number } {
  const rows = items
    .filter((i) => i.active)
    .map((i) => ({ ...i, key: normalize(i.name) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.foodId < b.foodId ? -1 : 1));
  const ms = new MiniSearch<{ id: number; first: string; head: string; name: string; brand: string }>(OPTIONS);
  ms.addAll(rows.map((r, n) => ({ id: n, first: r.name.split(',')[0]!, head: nameHead(r.name), name: r.name, brand: r.brand ?? '' })));
  const json = JSON.stringify({ format: INDEX_FORMAT, rows: rows.map((r): Row => [r.foodId, r.category, weightOf(r)]), index: ms });
  return { json, count: rows.length };
}

export class BaseSearchIndex {
  readonly #rows: ReadonlyArray<Row>;
  readonly #ms: MiniSearch;

  constructor(json: string) {
    const data = JSON.parse(json) as { format: number; rows: Row[]; index: unknown };
    if (data.format !== INDEX_FORMAT) throw new Error(`base catalog index format ${data.format}, expected ${INDEX_FORMAT}: rebuild it`);
    this.#rows = data.rows;
    this.#ms = MiniSearch.loadJS(data.index as never, OPTIONS);
  }

  search(q: BaseSearch): { ids: string[]; total: number } {
    const keep = (n: number) => {
      const [foodId, category] = this.#rows[n]!;
      return (q.category === undefined || category === q.category) && !q.exclude.has(foodId);
    };
    const words = q.needle.split(/\s+/).map(searchTerm).filter((w): w is string => w !== null);
    let order: number[];
    if (words.length === 0) {
      order = [];
      for (let n = 0; n < this.#rows.length; n++) if (keep(n)) order.push(n);
    } else {
      const options: SearchOptions = {
        combineWith: 'AND',
        prefix: true,
        fuzzy: (term) => (term.length >= RELEVANCE.fuzzyMinLength ? RELEVANCE.fuzzyDistance : false),
        weights: { prefix: RELEVANCE.prefixWeight, fuzzy: RELEVANCE.fuzzyWeight },
        boost: { first: RELEVANCE.firstBoost, head: RELEVANCE.headBoost },
        filter: (r) => keep(r.id as number),
        boostDocument: (id) => this.#rows[id as number]![2],
      };
      // Same score: the order of the name, so a page never shuffles between calls.
      order = this.#ms.search(words.join(' '), options).sort((a, b) => b.score - a.score || (a.id as number) - (b.id as number)).map((r) => r.id as number);
    }
    return { ids: order.slice(q.offset, q.offset + q.limit).map((n) => this.#rows[n]![0]), total: order.length };
  }
}
