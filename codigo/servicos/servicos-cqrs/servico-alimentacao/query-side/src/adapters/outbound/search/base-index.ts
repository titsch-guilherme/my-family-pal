// Name index of the base food catalog (ADR-0074 item 5, ADR-0075): a MiniSearch index built from the load artifact when
// the query Lambda is packaged (`scripts/build.ts`) and loaded into memory by the Lambda on the first search. It answers
// which items match a search and in which order (relevance, ADR-0075); the item itself comes from DynamoDB, where the
// load and the backoffice keep it. What the backoffice changed since the index was built comes in through `update`.
import { gunzipSync } from 'node:zlib';
import MiniSearch, { type SearchOptions } from 'minisearch';
import { normalize } from '../../../domain/food-view.ts';
import type { BaseSearch } from '../../../ports/read-model.ts';

export interface IndexedFood {
  readonly foodId: string;
  readonly name: string;
  /** The pt-BR name (ADR-0075 option D, machine translation); absent in items without it. */
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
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
export const INDEX_FORMAT = 3;  // rows: [foodId, category, weight, normalized name]; fields en-US and pt-BR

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
  /** In a pt-BR search the en-US name is a synonym: it still finds ("olive oil", "chicken"), but below the pt-BR name. */
  synonymWeight: 0.5,
  /** Typos are tolerated only in words longer than this (short words would match too much). */
  fuzzyMinLength: 5,
  fuzzyDistance: 0.2,
  /** Ready meals, baby food, fast food and restaurant dishes go down the list, they do not disappear. */
  categoryWeight: { 'prepared-meals': 0.35, 'sweets-and-desserts': 0.7, snacks: 0.7 } as Readonly<Record<string, number>>,
  /** The basic form of a food ("Bananas, raw", "Milk, whole") goes up a little. */
  basicForm: /\b(raw|whole|fresh|plain)\b/gi,
  basicWeight: 1.15,
  /** A food with many variants in the catalog ("Rice, white": 23 items; "Rice, black": 1) is a common one: its items go
   * up a little, by the logarithm of how many share the head of the name. */
  familyWeight: 0.01,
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

const FIELDS = ['first', 'head', 'name', 'brand', 'ptFirst', 'ptHead', 'ptName'];
/** Weight of each field by the language of the search: the name in that language first, the other as a synonym. */
const BOOST: Readonly<Record<'pt-BR' | 'en-US', { fields: string[]; boost: Record<string, number> }>> = {
  'en-US': { fields: ['first', 'head', 'name', 'brand'], boost: { first: RELEVANCE.firstBoost, head: RELEVANCE.headBoost } },
  'pt-BR': {
    fields: FIELDS,
    boost: {
      ptFirst: RELEVANCE.firstBoost,
      ptHead: RELEVANCE.headBoost,
      first: RELEVANCE.firstBoost * RELEVANCE.synonymWeight,
      head: RELEVANCE.headBoost * RELEVANCE.synonymWeight,
      name: RELEVANCE.synonymWeight,
    },
  },
};
/** Portuguese words that join the parts of a name ("Óleo de soja") and say nothing about the food. "para" stays out of the
 * list: without accents it is also "pará" ("castanha-do-pará"). */
export const PT_STOP_WORDS: ReadonlySet<string> = new Set(['a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'nas', 'nos', 'com', 'ou', 'por']);
const isPtStopWord = (t: string) => PT_STOP_WORDS.has(normalize(t));

/** "Limões", "pimentões" -> "limao", "pimentao": the Portuguese plural the English rule of `searchTerm` does not reach. */
const ptTerm = (word: string): string | null => {
  const w = normalize(word);
  return w.length > 4 && w.endsWith('oes') && w !== 'potatoes' && w !== 'tomatoes' ? `${w.slice(0, -3)}ao` : searchTerm(word);
};

const OPTIONS = {
  fields: FIELDS,
  storeFields: [],
  processTerm: (t: string, field?: string) => (field?.startsWith('pt') ? (isPtStopWord(t) ? null : ptTerm(t)) : searchTerm(t)),
};

type Row = readonly [foodId: string, category: string | null, weight: number, key: string];

const byKey = (a: Row, b: Row): number => (a[3] < b[3] ? -1 : a[3] > b[3] ? 1 : a[0] < b[0] ? -1 : 1);

/** Each basic word counts ("Egg, whole, raw, fresh" above "Egg, whole, dried"), and so does the size of the food's family. */
const weightOf = (i: IndexedFood, family: number): number =>
  (RELEVANCE.categoryWeight[i.category ?? ''] ?? 1) *
  RELEVANCE.basicWeight ** (i.name.match(RELEVANCE.basicForm)?.length ?? 0) *
  (1 + RELEVANCE.familyWeight * Math.log(family));

/** Words of a translated field, each once: "Manteiga, Manteiga clarificada" must not count butter twice. */
const once = (text: string): string => [...new Set(text.split(/\s+/).filter(Boolean))].join(' ');

type IndexedDocument = Readonly<Record<string, string | number>> & { readonly id: number };

const documentOf = (id: number, { name, names, brand }: IndexedFood): IndexedDocument => {
  const pt = names?.['pt-BR'] ?? '';
  return { id, first: name.split(',')[0]!, head: nameHead(name), name, brand: brand ?? '', ptFirst: once(pt.split(',')[0]!), ptHead: once(nameHead(pt)), ptName: once(pt) };
};

/** The food's family, from its normalized name: the items that share the head of the name. */
const familyOf = (key: string): string => normalize(nameHead(key));
const countFamilies = (keys: Iterable<string>): Map<string, number> => {
  const families = new Map<string, number>();
  for (const key of keys) families.set(familyOf(key), (families.get(familyOf(key)) ?? 0) + 1);
  return families;
};
const rowOf = (item: IndexedFood, key: string, families: ReadonlyMap<string, number>): Row => [item.foodId, item.category, weightOf(item, families.get(familyOf(key)) ?? 1), key];

/** Builds the serialized index (JSON) of the active items. Rows are sorted by normalized name: browsing shows that order. */
export function buildIndex(items: ReadonlyArray<IndexedFood>): { json: string; count: number } {
  const active = items.filter((i) => i.active).map((item) => ({ item, key: normalize(item.name) }));
  const families = countFamilies(active.map(({ key }) => key));
  const sorted = active.map(({ item, key }) => ({ item, row: rowOf(item, key, families) })).sort((a, b) => byKey(a.row, b.row));
  const ms = new MiniSearch<IndexedDocument>(OPTIONS);
  ms.addAll(sorted.map(({ item }, n) => documentOf(n, item)));
  const json = JSON.stringify({ format: INDEX_FORMAT, rows: sorted.map(({ row }) => row), index: ms });
  return { json, count: sorted.length };
}

export class BaseSearchIndex {
  /** By document id. An item that changed gets a new id; the row of the old one stays, out of `#order`. */
  readonly #rows: Row[];
  readonly #ms: MiniSearch<IndexedDocument>;
  /** Document id of each active item. */
  readonly #ids: Map<string, number>;
  /** Document ids in the order of the name, and the place of each one. */
  #order: ReadonlyArray<number>;
  #place: ReadonlyMap<number, number>;

  constructor(json: string) {
    const data = JSON.parse(json) as { format: number; rows: Row[]; index: unknown };
    if (data.format !== INDEX_FORMAT) throw new Error(`base catalog index format ${data.format}, expected ${INDEX_FORMAT}: rebuild it`);
    this.#rows = data.rows;
    this.#ms = MiniSearch.loadJS<IndexedDocument>(data.index as never, OPTIONS);
    this.#ids = new Map(data.rows.map(([foodId], n) => [foodId, n]));
    this.#order = data.rows.map((_row, n) => n);
    this.#place = new Map(this.#order.map((n) => [n, n]));
  }

  /** Items as they are now, after the backoffice changed them: a deactivated one leaves the search. */
  update(items: ReadonlyArray<IndexedFood>): void {
    if (items.length === 0) return;
    for (const { foodId } of items) {
      const old = this.#ids.get(foodId);
      if (old !== undefined) this.#ms.discard(old);
      this.#ids.delete(foodId);
    }
    const active = items.filter((item) => item.active).map((item) => ({ item, key: normalize(item.name) }));
    // Only the items that changed are weighed again: one more or one less in a family barely moves the others.
    const families = countFamilies([...[...this.#ids.values()].map((n) => this.#rows[n]![3]), ...active.map(({ key }) => key)]);
    for (const { item, key } of active) {
      const id = this.#rows.push(rowOf(item, key, families)) - 1;
      this.#ms.add(documentOf(id, item));
      this.#ids.set(item.foodId, id);
    }
    this.#order = [...this.#ids.values()].sort((a, b) => byKey(this.#rows[a]!, this.#rows[b]!));
    this.#place = new Map(this.#order.map((n, place) => [n, place]));
  }

  search(q: BaseSearch): { ids: string[]; total: number } {
    const keep = (n: number) => {
      const [foodId, category] = this.#rows[n]!;
      return (q.category === undefined || category === q.category) && !q.exclude.has(foodId);
    };
    // The same cut as the index: "couve-flor" is two words there, so it is two words here.
    const typed = q.needle.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    // "azeite de oliva": in pt-BR the joining words are left out of the search, unless they are all there is.
    const meaningful = q.locale === 'pt-BR' && typed.some((w) => !isPtStopWord(w)) ? typed.filter((w) => !isPtStopWord(w)) : typed;
    const words = meaningful.map(q.locale === 'pt-BR' ? ptTerm : searchTerm).filter((w): w is string => w !== null);
    let order: number[];
    if (words.length === 0) {
      order = this.#order.filter(keep);
    } else {
      const options: SearchOptions = {
        combineWith: 'AND',
        prefix: true,
        weights: { prefix: RELEVANCE.prefixWeight, fuzzy: RELEVANCE.fuzzyWeight },
        fields: BOOST[q.locale ?? 'en-US'].fields,
        boost: BOOST[q.locale ?? 'en-US'].boost,
        filter: (r) => keep(r.id as number),
        boostDocument: (id) => this.#rows[id as number]![2],
      };
      // Same score: the order of the name, so a page never shuffles between calls.
      const place = (id: number) => this.#place.get(id) ?? 0;
      const text = words.join(' ');
      const exact = this.#ms.search(text, options);
      // Typos only when nothing matches as typed: "maminha" must not bring "marinha" (seaweed) above the beef cut.
      const found = exact.length > 0 ? exact : this.#ms.search(text, { ...options, fuzzy: (term) => (term.length >= RELEVANCE.fuzzyMinLength ? RELEVANCE.fuzzyDistance : false) });
      order = found.sort((a, b) => b.score - a.score || place(a.id as number) - place(b.id as number)).map((r) => r.id as number);
    }
    return { ids: order.slice(q.offset, q.offset + q.limit).map((n) => this.#rows[n]![0]), total: order.length };
  }
}
