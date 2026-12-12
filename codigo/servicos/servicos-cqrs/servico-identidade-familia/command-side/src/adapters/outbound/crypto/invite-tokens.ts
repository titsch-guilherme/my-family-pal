import { createHash, randomBytes } from 'node:crypto';
import type { InviteTokens } from '../../../ports/identity-repository.ts';

/** SHA-256 (hex) of the token: the only form stored and used for lookups. */
export const hashInviteToken = (token: string): string => createHash('sha256').update(token, 'utf8').digest('hex');

/** 256 random bits, base64url (43 characters): opaque, unguessable, no personal data (RN-IDF-CONVITE-006). */
export const randomInviteTokens: InviteTokens = {
  generate: () => {
    const token = randomBytes(32).toString('base64url');
    return { token, tokenHash: hashInviteToken(token) };
  },
  hash: hashInviteToken,
};
