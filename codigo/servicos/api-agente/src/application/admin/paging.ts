import { ValidationError } from '@mfp/service-kit/errors';

/** The most a list of the management API gives in one answer (RN-BKO-MCP-006). */
const PAGE = 100;

export interface Page<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
}

/** For lists that are read whole: the cursor is the position in the list. */
export const pageOf = <T>(items: readonly T[], cursor?: string): Page<T> => {
  const start = cursor === undefined ? 0 : Number(cursor);
  if (!Number.isInteger(start) || start < 0) throw new ValidationError('Invalid cursor.', [{ pointer: '?cursor', detail: 'invalid' }]);
  const end = start + PAGE;
  return { items: items.slice(start, end), nextCursor: end < items.length ? String(end) : null };
};
