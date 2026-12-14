import type { CommandOutput, IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import type { InviteTokenSealer } from '../ports/identity-repository.ts';

/** `https://<origin>/invite/<token>` (RN-IDF-CONVITE-006). */
export const inviteLinkUrl = (baseUrl: string, token: string): string => `${baseUrl.replace(/\/$/, '')}/invite/${token}`;

/** Where the idempotency record of an invite command keeps the token: sealed, as in the invite item (ADR-0041). */
interface SealedLink {
  readonly tokenCiphertext: string;
  readonly tokenHash: string;
}

type ResultWithLink = Record<string, unknown> & { url?: unknown; sealedLink?: SealedLink };

/**
 * The output of CreateInvite, RenewInvite and CreateAccountLinkInvite as the idempotency record keeps it: the link
 * (which carries the token) replaced by the sealed token. Whoever reads the write table no longer finds a working link
 * there (cr01 IDF-005).
 */
export const sealInviteLink = (output: CommandOutput, sealed: SealedLink): CommandOutput => {
  const { url: _url, ...rest } = (output.result ?? {}) as ResultWithLink;
  return { ...output, result: { ...rest, sealedLink: { tokenCiphertext: sealed.tokenCiphertext, tokenHash: sealed.tokenHash } } };
};

/**
 * Idempotency store that gives back a replayed invite response with its link: it opens the sealed token with the
 * service's key and the same context as GetInviteShareLink, so a retry gets the same URL as the first answer.
 */
export const replayingInviteLinks = (store: IdempotencyStore, sealer: InviteTokenSealer, baseUrl: string): IdempotencyStore => ({
  mode: store.mode,
  save: (record) => store.save(record),
  find: async (scope, key): Promise<IdempotencyRecord | undefined> => {
    const record = await store.find(scope, key);
    const body = record?.body as { aggregateId?: string; result?: ResultWithLink } | undefined;
    const sealed = body?.result?.sealedLink;
    if (!record || !body?.result || !sealed || !body.aggregateId) return record;
    const token = await sealer.open(sealed.tokenCiphertext, { familyId: body.aggregateId, tokenHash: sealed.tokenHash });
    const { sealedLink: _sealed, ...result } = body.result;
    return { ...record, body: { ...body, result: { ...result, url: inviteLinkUrl(baseUrl, token) } } };
  },
});
