import { createHash, createHmac, randomBytes } from 'node:crypto';
import type { TokenKeys } from '../../../ports/waitlist.ts';

/**
 * Keys derived from the environment secret (ADR-0037 §3): the email hash (lookup key) and the link tokens, which are
 * HMACs of the entry id and a stored nonce. The table keeps only the nonce and the SHA-256 of each token, so the table
 * alone cannot rebuild a link; the confirmation email reaction rebuilds it with the secret.
 */
export const createHmacTokenKeys = (secret: string): TokenKeys => {
  if (secret.length < 32) throw new Error('The waitlist secret must have at least 32 characters.');
  const key = (purpose: string) => createHmac('sha256', secret).update(purpose).digest();
  const emailKey = key('waitlist/email-hash/v1');
  const confirmKey = key('waitlist/confirm-token/v1');
  const leaveKey = key('waitlist/leave-token/v1');
  const sourceKey = key('waitlist/request-source/v1');
  const mac = (k: Buffer, value: string) => createHmac('sha256', k).update(value).digest('base64url');
  return {
    hashEmail: (email) => mac(emailKey, email),
    nonce: () => randomBytes(16).toString('base64url'),
    // 256-bit tokens, URL-safe, 43 characters: inside the contract pattern `^[A-Za-z0-9_-]{22,128}$`.
    confirmToken: (entryId, nonce) => mac(confirmKey, `${entryId}.${nonce}`),
    leaveToken: (entryId, nonce) => mac(leaveKey, `${entryId}.${nonce}`),
    hashToken: (token) => createHash('sha256').update(token).digest('base64url'),
    hashSource: (address) => mac(sourceKey, address),
  };
};
