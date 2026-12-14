import type { FieldCipher } from '@mfp/service-kit/crypto';
import type { InviteTokenSealer } from '../../../ports/identity-repository.ts';

/**
 * Encryption context of an invite token (ADR-0041). The query side decrypts with the same context, so a ciphertext
 * copied to another invite or family does not open. Identifiers only, never the token.
 */
export const inviteTokenContext = (familyId: string, tokenHash: string) => ({
  service: 'identidade-familia',
  purpose: 'invite-token',
  familyId,
  tokenHash,
});

export const fieldCipherSealer = (cipher: FieldCipher): InviteTokenSealer => ({
  seal: (token, { familyId, tokenHash }) => cipher.encrypt(token, inviteTokenContext(familyId, tokenHash)),
  open: (ciphertext, { familyId, tokenHash }) => cipher.decrypt(ciphertext, inviteTokenContext(familyId, tokenHash)),
});
