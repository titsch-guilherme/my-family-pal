// Name index of the base food catalog (ADR-0074 item 5): SQLite with FTS5, built from the load artifact when the
// query Lambda is packaged (`scripts/build.ts`) and opened read only by the Lambda. It answers which items match a
// search and in which order; the item itself comes from DynamoDB, where the load (and, later, the backoffice) keeps it.
import { DatabaseSync } from 'node:sqlite';
import { gunzipSync } from 'node:zlib';
import { normalize } from '../../../domain/food-view.ts';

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

/** Writes the index file. Rows are inserted sorted by normalized name, so `rowid` order is the display order. */
export function buildIndex(path: string, items: ReadonlyArray<IndexedFood>): number {
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      PRAGMA journal_mode = OFF;
      CREATE TABLE food (rowid INTEGER PRIMARY KEY, foodId TEXT NOT NULL UNIQUE, name TEXT NOT NULL, brand TEXT, category TEXT);
      CREATE VIRTUAL TABLE food_fts USING fts5(name, brand, content='food', content_rowid='rowid', tokenize="unicode61 remove_diacritics 2");
      CREATE INDEX food_category ON food (category, rowid);
    `);
    const rows = items
      .filter((i) => i.active)
      .map((i) => ({ ...i, key: normalize(i.name) }))
      .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.foodId < b.foodId ? -1 : 1));
    const insert = db.prepare('INSERT INTO food (rowid, foodId, name, brand, category) VALUES (?, ?, ?, ?, ?)');
    db.exec('BEGIN');
    rows.forEach((r, n) => insert.run(n + 1, r.foodId, r.name, r.brand ?? null, r.category));
    db.exec("INSERT INTO food_fts (food_fts) VALUES ('rebuild'); COMMIT; VACUUM;");
    return rows.length;
  } finally {
    db.close();
  }
}

/** FTS5 query of a normalized needle: every word as a prefix (`feij` finds `Feijão`), all words required. */
export const ftsQuery = (needle: string): string =>
  needle
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w !== '')
    .map((w) => `"${w}"*`)
    .join(' ');

export class SqliteBaseIndex {
  readonly #db: DatabaseSync;

  constructor(path: string) {
    this.#db = new DatabaseSync(path, { readOnly: true });
  }

  search(q: { needle: string; category?: string | undefined; exclude: ReadonlySet<string>; offset: number; limit: number }): { ids: string[]; total: number } {
    const match = ftsQuery(q.needle);
    const where: string[] = [];
    const params: (string | number)[] = [];
    if (match) {
      where.push('food.rowid IN (SELECT rowid FROM food_fts WHERE food_fts MATCH ?)');
      params.push(match);
    }
    if (q.category !== undefined) {
      where.push('food.category = ?');
      params.push(q.category);
    }
    if (q.exclude.size > 0) {
      where.push('food.foodId NOT IN (SELECT value FROM json_each(?))');
      params.push(JSON.stringify([...q.exclude]));
    }
    const filter = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (this.#db.prepare(`SELECT count(*) AS n FROM food ${filter}`).get(...params) as { n: number }).n;
    const ids = (this.#db.prepare(`SELECT foodId FROM food ${filter} ORDER BY food.rowid LIMIT ? OFFSET ?`).all(...params, q.limit, q.offset) as { foodId: string }[]).map((r) => r.foodId);
    return { ids, total };
  }
}
