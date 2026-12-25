import { DomainError } from '@mfp/service-kit/errors';

/** Opaque cursor (`nextToken`): JSON in base64url. The use case that reads it validates its fields and that it belongs to the query. */
export const encodePageToken = (key: Readonly<Record<string, unknown>>): string =>
  Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');

export const decodePageToken = (token: string): Record<string, unknown> | undefined => {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
};

/** Offset of a cursor that carries `{ offset, search }`. */
export function cursorOffset(cursor: string, search: string): number {
  const token = decodePageToken(cursor);
  const offset = token?.offset;
  if (typeof offset !== 'number' || !Number.isInteger(offset) || offset < 0 || token?.search !== search) {
    throw new DomainError('invalid-cursor', 'The cursor does not belong to this search.', 400);
  }
  return offset;
}
