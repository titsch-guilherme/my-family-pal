/** Cursor opaco (`nextToken`): JSON em base64url. Os adaptadores validam que o cursor pertence à família da consulta. */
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
