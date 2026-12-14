// Use cases of the public commands (ADR-0037 §1 and §7). No actor: anyone may call them, so every answer is the same
// whatever the address or token (RN-LND-ESPERA-009, RF-LND-ESPERA-005), and nothing here logs the email or a token.
import { ConflictError, DomainError } from '@mfp/service-kit/errors';
import {
  canResend,
  confirm,
  isExpired,
  newEntry,
  normalizeEmail,
  removed,
  resend,
  type Locale,
  type RemovalReason,
  type WaitlistEntry,
} from '../domain/waitlist-entry.ts';
import { ConcurrentChangeError, type Clock, type EventMetadata, type IdGenerator, type TokenKeys, type WaitlistRepository } from '../ports/waitlist.ts';

export interface WaitlistDeps {
  readonly entries: WaitlistRepository;
  readonly keys: TokenKeys;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** Outcome kept for logs and metrics only: the HTTP answer never tells them apart. */
export type JoinOutcome = 'created' | 'resent' | 'throttled' | 'already-confirmed';
export type ConfirmOutcome = 'confirmed' | 'already-confirmed';
export type LeaveOutcome = 'removed' | 'unknown';

export interface JoinWaitlist {
  readonly email: string;
  readonly locale: Locale;
  readonly consentTextVersion: string;
  readonly meta: EventMetadata;
}

/** The single error of the confirmation link (expired, unknown or of a deleted entry). */
export class LinkUnavailableError extends DomainError {
  constructor() {
    super('waitlist-link-unavailable', 'This link is no longer valid.', 422);
  }
}

const MAX_ATTEMPTS = 3;

/**
 * A change cancelled by a concurrent one (a version or lookup that moved, or DynamoDB's `TransactionConflict`) runs
 * again on fresh state; after the last attempt it is a 409, not an unhandled 500 (DEC-335, as DEC-385).
 */
const retryOnConcurrentChange = async <T>(run: () => Promise<T>): Promise<T> => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (!(error instanceof ConcurrentChangeError)) throw error;
      if (attempt >= MAX_ATTEMPTS) throw new ConflictError('Another change happened at the same time; try again.', 'concurrent-update');
    }
  }
};

const tokensFor = (deps: WaitlistDeps, entryId: string) => {
  const confirmNonce = deps.keys.nonce();
  const leaveNonce = deps.keys.nonce();
  return {
    confirmNonce,
    confirmTokenHash: deps.keys.hashToken(deps.keys.confirmToken(entryId, confirmNonce)),
    leaveNonce,
    leaveTokenHash: deps.keys.hashToken(deps.keys.leaveToken(entryId, leaveNonce)),
  };
};

export const joinWaitlist =
  (deps: WaitlistDeps) =>
  (cmd: JoinWaitlist): Promise<JoinOutcome> =>
    retryOnConcurrentChange(async () => {
      const now = deps.clock.now();
      const email = normalizeEmail(cmd.email);
      const emailHash = deps.keys.hashEmail(email);
      let existing = await deps.entries.findByEmailHash(emailHash);
      if (existing && isExpired(existing, now)) {
        // Discarded at expiry (RN-LND-ESPERA-005); the TTL has not deleted it yet.
        await deps.entries.remove({ entry: existing, events: [], meta: cmd.meta });
        existing = undefined;
      }
      if (!existing) {
        const entryId = deps.ids.next();
        const { entry, events } = newEntry({
          entryId,
          eventId: deps.ids.next(),
          email,
          emailHash,
          locale: cmd.locale,
          consentTextVersion: cmd.consentTextVersion,
          tokens: tokensFor(deps, entryId),
          now,
        });
        await deps.entries.save({ entry, expectedVersion: null, events, meta: cmd.meta });
        return 'created';
      }
      if (existing.status === 'confirmed') return 'already-confirmed';
      if (!canResend(existing, now)) return 'throttled';
      const confirmNonce = deps.keys.nonce();
      const { entry, events } = resend(existing, {
        eventId: deps.ids.next(),
        locale: cmd.locale,
        consentTextVersion: cmd.consentTextVersion,
        confirm: { confirmNonce, confirmTokenHash: deps.keys.hashToken(deps.keys.confirmToken(existing.entryId, confirmNonce)) },
        now,
      });
      await deps.entries.save({
        entry,
        expectedVersion: existing.version,
        replacedConfirmTokenHash: existing.confirmTokenHash,
        events,
        meta: cmd.meta,
      });
      return 'resent';
    });

export const confirmWaitlistEmail =
  (deps: WaitlistDeps) =>
  (cmd: { readonly token: string; readonly meta: EventMetadata }): Promise<ConfirmOutcome> =>
    retryOnConcurrentChange(async () => {
      const now = deps.clock.now();
      const found = await deps.entries.findByTokenHash(deps.keys.hashToken(cmd.token));
      if (!found || found.kind !== 'confirm') throw new LinkUnavailableError();
      const { entry: current } = found;
      // Opening the link again after confirming gives the same success (CMD-ConfirmWaitlistEmail).
      if (current.status === 'confirmed') return 'already-confirmed';
      if (isExpired(current, now)) throw new LinkUnavailableError();
      const { entry, events } = confirm(current, deps.ids.next(), now);
      await deps.entries.save({ entry, expectedVersion: current.version, events, meta: cmd.meta });
      return 'confirmed';
    });

/** Re-reads the entry by the token on each attempt, so a removal racing a resend or a confirmation still succeeds (cr01 LND-008). */
export const leaveWaitlist =
  (deps: WaitlistDeps) =>
  (cmd: { readonly token: string; readonly meta: EventMetadata }): Promise<LeaveOutcome> =>
    retryOnConcurrentChange(async () => {
      const found = await deps.entries.findByTokenHash(deps.keys.hashToken(cmd.token));
      if (!found || found.kind !== 'leave') return 'unknown';
      await removeEntry(deps, found.entry, 'left', cmd.meta);
      return 'removed';
    });

const removeEntry = (deps: WaitlistDeps, entry: WaitlistEntry, reason: RemovalReason, meta: EventMetadata) =>
  deps.entries.remove({ entry, events: [removed(entry, reason, deps.ids.next(), deps.clock.now())], meta });

/** SES said the address is gone (permanent bounce) or the person complained: delete it (ADR-0037 §2). */
export const removeRejectedAddress =
  (deps: WaitlistDeps) =>
  (cmd: { readonly email: string; readonly reason: 'bounced' | 'complained'; readonly meta: EventMetadata }): Promise<LeaveOutcome> =>
    retryOnConcurrentChange(async () => {
      const entry = await deps.entries.findByEmailHash(deps.keys.hashEmail(normalizeEmail(cmd.email)));
      if (!entry) return 'unknown';
      await removeEntry(deps, entry, cmd.reason, cmd.meta);
      return 'removed';
    });
