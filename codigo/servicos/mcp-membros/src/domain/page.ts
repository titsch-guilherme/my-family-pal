/** Most items of one answer (RN-IA-MCP-010). */
export const PAGE_ITEMS = 100;

export interface Page {
  readonly data: unknown;
  readonly nextCursor?: string;
}

/** Position in the lists of the answer, one after the other. `undefined`: not a cursor of this server. */
export const positionOf = (cursor: unknown): number | undefined => {
  if (cursor === undefined) return 0;
  const position = typeof cursor === 'string' && /^i[1-9]\d{0,6}$/.test(cursor) ? Number(cursor.slice(1)) : Number.NaN;
  return Number.isNaN(position) ? undefined : position;
};

/** One page of an answer whose contract has no pages: its lists are cut, and the rest is the same in every page. */
export const pageOf = (data: unknown, position: number): Page => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { data };
  let before = 0;
  const entries = Object.entries(data).map(([name, value]): [string, unknown] => {
    if (!Array.isArray(value)) return [name, value];
    const start = position - before;
    before += value.length;
    return [name, value.slice(Math.max(0, start), Math.max(0, start + PAGE_ITEMS))];
  });
  const next = position + PAGE_ITEMS;
  return { data: Object.fromEntries(entries), ...(before > next ? { nextCursor: `i${next}` } : {}) };
};
