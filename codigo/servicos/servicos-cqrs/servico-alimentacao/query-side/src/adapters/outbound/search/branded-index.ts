// Name index of the branded products (RN-ALI-ALIMENTO-022 e, ADR-0074 item 5): some 720 thousand names, too many for the
// MiniSearch index of the generic foods (4 times the memory and seconds to open). This one is a single binary file read
// as typed arrays: the sorted words, and for each word the products that have it. The products are numbered from the
// most to the least looked up, so the answer comes out in order without a score, and the page is read from DynamoDB.
//
// File: 4 bytes with the length of the header, the header (JSON), and the sections it lists, each at a multiple of 8.
import { BRANDED_PREFIX, normalize } from '../../../domain/food-view.ts';
import { RELEVANCE } from './base-index.ts';
import { ptTerm, searchTerm, typedTerms } from './terms.ts';

/** Format of the file; another one is refused instead of being searched wrongly. */
export const BRANDED_INDEX_FORMAT = 1;

export interface IndexedProduct {
  readonly foodId: string;
  readonly name: string;
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
  readonly brand: string | null;
  readonly category: string | null;
}

interface Header {
  readonly format: number;
  readonly count: number;
  readonly categories: ReadonlyArray<string>;
  readonly sections: Readonly<Record<string, readonly [offset: number, bytes: number]>>;
}

/** Words of a text as they are indexed; the "s" of "Lay's" says nothing. */
const wordsOf = (text: string, term: (w: string) => string | null = searchTerm): string[] =>
  normalize(text).split(/[^\p{L}\p{N}]+/u).map((w) => (w === '' ? null : term(w))).filter((w): w is string => w !== null && w !== 's');

const brandKey = (words: ReadonlyArray<string>): string => words.join(' ');

const varints = (numbers: ReadonlyArray<number>, out: number[]) => {
  let last = 0;
  for (const n of numbers) {
    let delta = n - last;
    last = n;
    while (delta > 127) { out.push((delta & 127) | 128); delta >>>= 7; }
    out.push(delta);
  }
};

/** A sorted list of keys, each with the products that have it (ascending, as differences). */
function listSections(prefix: string, lists: ReadonlyMap<string, ReadonlyArray<number>>): [string, Uint8Array][] {
  const keys = [...lists.keys()].sort((a, b) => (a < b ? -1 : 1));
  const offsets = new Uint32Array(keys.length + 1);
  const postings: Uint8Array[] = [];
  let at = 0;
  keys.forEach((k, i) => {
    const bytes: number[] = [];
    varints(lists.get(k)!, bytes);
    postings.push(Uint8Array.from(bytes));
    at += bytes.length;
    offsets[i + 1] = at;
  });
  return [
    [`${prefix}Keys`, Buffer.from(keys.join('\n'), 'utf8')],
    [`${prefix}Offsets`, new Uint8Array(offsets.buffer)],
    [`${prefix}Postings`, Buffer.concat(postings)],
  ];
}

/**
 * Builds the file. `products` come in the order the search shows them. `genericWords` are the words that start the name
 * of a generic food: a brand made only of them ("Milk", "Butter") is not a typed brand, or it would hide the food.
 */
export function buildBrandedIndex(products: ReadonlyArray<IndexedProduct>, genericWords: ReadonlySet<string>): Buffer {
  const words = new Map<string, number[]>();
  const brands = new Map<string, number[]>();
  const codes = new Float64Array(products.length);
  const categories: string[] = [];
  const categoryOf = new Uint8Array(products.length);
  const add = (map: Map<string, number[]>, key: string, n: number) => {
    const list = map.get(key);
    if (!list) map.set(key, [n]);
    else if (list[list.length - 1] !== n) list.push(n);
  };
  products.forEach((p, n) => {
    codes[n] = Number(p.foodId.slice(BRANDED_PREFIX.length));
    let c = categories.indexOf(p.category ?? '');
    if (c === -1) c = categories.push(p.category ?? '') - 1;
    categoryOf[n] = c;
    const brand = wordsOf(p.brand ?? '');
    for (const w of [...wordsOf(p.name), ...brand, ...wordsOf(p.names?.['pt-BR'] ?? '', ptTerm)]) add(words, w, n);
    if (brand.length > 0 && !brand.every((w) => genericWords.has(w))) add(brands, brandKey(brand), n);
  });
  const parts: [string, Uint8Array][] = [
    ['codes', new Uint8Array(codes.buffer)],
    ['categories', categoryOf],
    ...listSections('word', words),
    ...listSections('brand', brands),
  ];
  const sections: Record<string, [number, number]> = {};
  let at = 0;
  for (const [name, bytes] of parts) { sections[name] = [at, bytes.byteLength]; at += Math.ceil(bytes.byteLength / 8) * 8; }
  const header = Buffer.from(JSON.stringify({ format: BRANDED_INDEX_FORMAT, count: products.length, categories, sections } satisfies Header), 'utf8');
  const start = Math.ceil((4 + header.length) / 8) * 8;
  const file = Buffer.alloc(start + at);
  file.writeUInt32LE(header.length, 0);
  header.copy(file, 4);
  for (const [name, bytes] of parts) file.set(bytes, start + sections[name]![0]);
  return file;
}

/** One letter changed, missing or extra, or two neighbours swapped. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a.charCodeAt(i) === b.charCodeAt(i)) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

class PostingLists {
  readonly #keys: ReadonlyArray<string>;
  readonly #offsets: Uint32Array;
  readonly #postings: Uint8Array;

  constructor(keys: Uint8Array, offsets: Uint8Array, postings: Uint8Array) {
    this.#keys = keys.byteLength === 0 ? [] : Buffer.from(keys.buffer, keys.byteOffset, keys.byteLength).toString('utf8').split('\n');
    this.#offsets = new Uint32Array(offsets.buffer, offsets.byteOffset, offsets.byteLength / 4);
    this.#postings = postings;
  }

  /** Position of the first key that is not before `key`. */
  from(key: string): number {
    let low = 0;
    let high = this.#keys.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (this.#keys[mid]! < key) low = mid + 1; else high = mid;
    }
    return low;
  }

  key(i: number): string | undefined {
    return this.#keys[i];
  }

  /** Positions of the keys one typo away from the word. */
  near(word: string): number[] {
    const found: number[] = [];
    for (let i = 0; i < this.#keys.length; i++) if (oneTypo(word, this.#keys[i]!)) found.push(i);
    return found;
  }

  each(i: number, visit: (product: number) => void): void {
    const end = this.#offsets[i + 1]!;
    let n = 0;
    for (let at = this.#offsets[i]!; at < end; ) {
      let delta = 0;
      let shift = 0;
      let byte: number;
      do { byte = this.#postings[at++]!; delta |= (byte & 127) << shift; shift += 7; } while (byte > 127);
      n += delta;
      visit(n);
    }
  }
}

/** How well a product answers a search, from the best. */
const BRAND = 3; // the brand was typed and it is this product's
const WHOLE = 2; // every typed word is a whole word of the product
const PREFIX = 1; // some typed word is only the start of one, or has a typo

export interface BrandedMatches {
  /** Products of a typed brand: they come before the generic foods (ALI-P-52). */
  readonly ofTypedBrand: number;
  /** The products that have every typed word whole. */
  readonly whole: number;
  readonly partial: number;
  /** A page of one of the three groups, in the order of the index. */
  page(group: 'ofTypedBrand' | 'whole' | 'partial', offset: number, limit: number): string[];
}

export class BrandedIndex {
  readonly count: number;
  readonly #categories: ReadonlyArray<string>;
  readonly #codes: Float64Array;
  readonly #categoryOf: Uint8Array;
  readonly #words: PostingLists;
  readonly #brands: PostingLists;

  constructor(file: Buffer) {
    // Typed arrays need an aligned start, and a Buffer from the pool may not have one.
    const bytes = file.byteOffset % 8 === 0 ? file : Buffer.from(new Uint8Array(file).buffer);
    const length = bytes.readUInt32LE(0);
    const header = JSON.parse(bytes.toString('utf8', 4, 4 + length)) as Header;
    if (header.format !== BRANDED_INDEX_FORMAT) throw new Error(`branded index format ${header.format}, expected ${BRANDED_INDEX_FORMAT}: rebuild it`);
    const start = Math.ceil((4 + length) / 8) * 8;
    const section = (name: string) => new Uint8Array(bytes.buffer, bytes.byteOffset + start + header.sections[name]![0], header.sections[name]![1]);
    this.count = header.count;
    this.#categories = header.categories;
    const codes = section('codes');
    this.#codes = new Float64Array(codes.buffer, codes.byteOffset, header.count);
    this.#categoryOf = section('categories');
    this.#words = new PostingLists(section('wordKeys'), section('wordOffsets'), section('wordPostings'));
    this.#brands = new PostingLists(section('brandKeys'), section('brandOffsets'), section('brandPostings'));
  }

  /** Without text there is no match: browsing the catalog shows the generic foods only. */
  search(q: { readonly needle: string; readonly category?: string | undefined; readonly exclude: ReadonlySet<string>; readonly locale?: 'pt-BR' | 'en-US' | undefined }): BrandedMatches {
    const typed = typedTerms(q.needle, q.locale);
    const words = typed.length > 1 ? typed.filter((w) => w !== 's') : typed;
    const none: BrandedMatches = { ofTypedBrand: 0, whole: 0, partial: 0, page: () => [] };
    const category = q.category === undefined ? undefined : this.#categories.indexOf(q.category);
    if (words.length === 0 || category === -1) return none;

    let match: Uint8Array | undefined;
    for (const word of words) {
      const has = new Uint8Array(this.count);
      let found = false;
      for (let i = this.#words.from(word); this.#words.key(i)?.startsWith(word); i++) {
        found = true;
        const level = this.#words.key(i) === word ? WHOLE : PREFIX;
        this.#words.each(i, (n) => { if (has[n]! < level) has[n] = level; });
      }
      // A word no product has is taken as a typo, when it is long enough (RN-ALI-ALIMENTO-007).
      if (!found && word.length >= RELEVANCE.fuzzyMinLength) for (const i of this.#words.near(word)) this.#words.each(i, (n) => { has[n] = PREFIX; });
      if (!match) match = has;
      else for (let n = 0; n < match.length; n++) if (has[n]! < match[n]!) match[n] = has[n]!;
    }
    // Any run of typed words that is a brand: "green field" in "green field granola". Cut as the brands are in the file:
    // the joining words that the pt-BR search leaves out stay here ("O Organics", "Café de Olla").
    const asTyped = wordsOf(q.needle);
    for (let from = 0; from < asTyped.length; from++) {
      for (let to = from + 1; to <= asTyped.length; to++) {
        const key = brandKey(asTyped.slice(from, to));
        const i = this.#brands.from(key);
        if (this.#brands.key(i) === key) this.#brands.each(i, (n) => { if (match![n]! > 0) match![n] = BRAND; });
      }
    }
    for (const id of q.exclude) {
      if (!id.startsWith(BRANDED_PREFIX)) continue;
      const n = this.#codes.indexOf(Number(id.slice(BRANDED_PREFIX.length)));
      if (n !== -1) match![n] = 0;
    }
    const totals = [0, 0, 0, 0];
    for (let n = 0; n < match!.length; n++) {
      if (category !== undefined && this.#categoryOf[n] !== category) match![n] = 0;
      totals[match![n]!]!++;
    }
    const levels = { ofTypedBrand: BRAND, whole: WHOLE, partial: PREFIX } as const;
    return {
      ofTypedBrand: totals[BRAND]!,
      whole: totals[WHOLE]!,
      partial: totals[PREFIX]!,
      page: (group, offset, limit) => {
        const out: string[] = [];
        let skip = offset;
        for (let n = 0; n < match!.length && out.length < limit; n++) {
          if (match![n] !== levels[group]) continue;
          if (skip > 0) skip--; else out.push(`${BRANDED_PREFIX}${String(this.#codes[n]).padStart(14, '0')}`);
        }
        return out;
      },
    };
  }
}
