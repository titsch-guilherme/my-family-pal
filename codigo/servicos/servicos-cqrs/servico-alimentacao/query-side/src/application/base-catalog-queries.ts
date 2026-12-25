// The operators' queries on the base catalog (RF-BKO-CATBASE-001, -008).
import { createHash } from 'node:crypto';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { detailOf, filterBaseFoods, summaryOf, type BaseFoodFilter, type BaseFoodSummary } from '../domain/base-catalog.ts';
import type { ManagedBaseCatalog } from '../ports/base-catalog-management.ts';
import { cursorOffset, decodePageToken, encodePageToken } from './page-token.ts';

export interface SearchBaseFoods extends BaseFoodFilter {
  readonly cursor?: string;
  readonly limit?: number;
}

export interface FoundBaseFoods {
  readonly items: ReadonlyArray<BaseFoodSummary>;
  readonly total: number;
  readonly nextCursor: string | null;
}

/** RF-BKO-CATBASE-001 C02. */
const PAGE_SIZE = 50;
/** Most entries of the history in an answer (RN-BKO-MCP-006). */
const HISTORY_SIZE = 100;

/** Which search a cursor belongs to. Hashed: the cursor goes in the URL, where the term may not be (DEC-437). */
const searchId = ({ term, status, verified, origin, category }: BaseFoodFilter): string =>
  createHash('sha256').update(JSON.stringify([term, status, verified, origin, category])).digest('base64url').slice(0, 16);

export const searchBaseFoods =
  (catalog: ManagedBaseCatalog) =>
  async ({ cursor, limit = PAGE_SIZE, ...filter }: SearchBaseFoods): Promise<FoundBaseFoods> => {
    const search = searchId(filter);
    const offset = cursor === undefined ? 0 : cursorOffset(cursor, search);
    const found = filterBaseFoods(await catalog.list(), filter);
    const next = offset + limit;
    return {
      items: found.slice(offset, next).map(summaryOf),
      total: found.length,
      nextCursor: next < found.length ? encodePageToken({ offset: next, search }) : null,
    };
  };

/** Version where the page before ended. */
const versionBefore = (cursor: string, baseFoodId: string): number => {
  const token = decodePageToken(cursor);
  if (token?.baseFoodId !== baseFoodId || !Number.isInteger(token.before)) throw new DomainError('invalid-cursor', 'The cursor does not belong to this item.', 400);
  return token.before as number;
};

export const getBaseFood =
  (catalog: ManagedBaseCatalog) =>
  async ({ baseFoodId, cursor }: { readonly baseFoodId: string; readonly cursor?: string }) => {
    const before = cursor === undefined ? undefined : versionBefore(cursor, baseFoodId);
    const [food, entries] = await Promise.all([catalog.get(baseFoodId), catalog.history(baseFoodId, { limit: HISTORY_SIZE + 1, before })]);
    if (!food) throw new NotFoundError('Item não encontrado no catálogo base.', 'base_food_not_found');
    const changes = entries.map(({ version, at, operatorName, channel, batchId, reason, changes }) => ({ version, at, by: operatorName, channel, batchId, reason, changes }));
    // An operator's first change makes version 2: version 1 is what the load wrote.
    const load = food.loadedAt === undefined ? [] : [{ version: 1, at: food.loadedAt, by: 'system', channel: 'system' as const, batchId: null, reason: null, changes: [] }];
    const all = [...changes, ...load];
    const history = all.slice(0, HISTORY_SIZE);
    return { item: detailOf(food), history, nextCursor: all.length > HISTORY_SIZE ? encodePageToken({ baseFoodId, before: history.at(-1)?.version }) : null };
  };
