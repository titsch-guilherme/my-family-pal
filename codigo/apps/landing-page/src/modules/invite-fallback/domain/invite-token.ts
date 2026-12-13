// The invite token is a single-use secret (ADR-0023). Only its FORMAT is validated here, so the API is not called
// with junk; the real validity (expired, used, cancelled, unknown) is decided by the service.
// Assumption (see app README): opaque URL-safe token, 16 to 128 characters of [A-Za-z0-9_-].

declare const inviteTokenBrand: unique symbol;
export type InviteToken = string & { readonly [inviteTokenBrand]: true };

const INVITE_TOKEN_FORMAT = /^[A-Za-z0-9_-]{16,128}$/;

export function parseInviteToken(raw: string | null | undefined): InviteToken | null {
  if (raw === null || raw === undefined) return null;
  return INVITE_TOKEN_FORMAT.test(raw) ? (raw as InviteToken) : null;
}
