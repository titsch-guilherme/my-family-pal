// Waitlist entry (CAP-LND-ESPERA, ADR-0037 §3): the email and the page language only (RN-LND-ESPERA-003); double opt-in
// with a link valid for 7 days (RN-LND-ESPERA-005); a confirmed entry has no expiry (RN-LND-ESPERA-008); leaving,
// a permanent bounce or a complaint deletes it at once (RN-LND-ESPERA-007, RNF-PRIV-006).

export type Locale = 'en-US' | 'pt-BR';
export type EntryStatus = 'pending' | 'confirmed';
export type RemovalReason = 'left' | 'bounced' | 'complained';

/** Link validity and pending retention (RN-LND-ESPERA-005). */
export const CONFIRMATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** Per-address limit of confirmation emails (ADR-0037 §6): one every 10 minutes, three a day. */
export const RESEND_INTERVAL_MS = 10 * 60 * 1000;
export const MAX_SENDS_PER_DAY = 3;

export interface WaitlistEntry {
  readonly entryId: string;
  /** HMAC of the normalized email: the lookup key (the email itself is never a key). */
  readonly emailHash: string;
  readonly email: string;
  readonly locale: Locale;
  readonly status: EntryStatus;
  /** Nonce of the current confirmation link (rotated on every resend); the token itself is derived, never stored. */
  readonly confirmNonce: string;
  readonly confirmTokenHash: string;
  /** Nonce of the "leave the list" link: fixed for the life of the entry, so the links of older emails keep working. */
  readonly leaveNonce: string;
  readonly leaveTokenHash: string;
  readonly consentTextVersion: string;
  readonly requestedAt: string;
  readonly confirmationExpiresAt: string;
  readonly confirmedAt?: string;
  /** Day (UTC, `YYYY-MM-DD`) and count of confirmation emails, and the time of the last one (ADR-0037 §6). */
  readonly sendDay: string;
  readonly sendsToday: number;
  readonly lastSentAt: string;
  readonly version: number;
}

export interface DomainEvent<TData = Record<string, unknown>> {
  readonly eventId: string;
  readonly type: 'WaitlistSignupRequested' | 'WaitlistSignupConfirmed' | 'WaitlistEntryRemoved';
  readonly major: 1;
  readonly aggregateId: string;
  readonly occurredAt: string;
  /** Never carries the email (ADR-0037 §1). */
  readonly data: TData;
}

export const normalizeEmail = (raw: string): string => raw.trim().toLowerCase();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidEmail = (email: string): boolean => email.length >= 3 && email.length <= 254 && EMAIL.test(email);

const day = (at: Date): string => at.toISOString().slice(0, 10);

/** A pending entry whose link expired is gone (the DynamoDB TTL deletes it later, so reads must ignore it). */
export const isExpired = (entry: WaitlistEntry, now: Date): boolean =>
  entry.status === 'pending' && Date.parse(entry.confirmationExpiresAt) <= now.getTime();

/** Whether another confirmation email may be sent to this address now. */
export const canResend = (entry: WaitlistEntry, now: Date): boolean => {
  if (now.getTime() - Date.parse(entry.lastSentAt) < RESEND_INTERVAL_MS) return false;
  return entry.sendDay !== day(now) || entry.sendsToday < MAX_SENDS_PER_DAY;
};

export interface Tokens {
  readonly confirmNonce: string;
  readonly confirmTokenHash: string;
  readonly leaveNonce: string;
  readonly leaveTokenHash: string;
}

const requested = (entry: WaitlistEntry, eventId: string, now: Date): DomainEvent => ({
  eventId,
  type: 'WaitlistSignupRequested',
  major: 1,
  aggregateId: entry.entryId,
  occurredAt: now.toISOString(),
  data: { entryId: entry.entryId, locale: entry.locale, confirmationExpiresAt: entry.confirmationExpiresAt },
});

export const newEntry = (input: {
  readonly entryId: string;
  readonly eventId: string;
  readonly email: string;
  readonly emailHash: string;
  readonly locale: Locale;
  readonly consentTextVersion: string;
  readonly tokens: Tokens;
  readonly now: Date;
}): { entry: WaitlistEntry; events: DomainEvent[] } => {
  const at = input.now.toISOString();
  const entry: WaitlistEntry = {
    entryId: input.entryId,
    emailHash: input.emailHash,
    email: input.email,
    locale: input.locale,
    status: 'pending',
    ...input.tokens,
    consentTextVersion: input.consentTextVersion,
    requestedAt: at,
    confirmationExpiresAt: new Date(input.now.getTime() + CONFIRMATION_TTL_MS).toISOString(),
    sendDay: day(input.now),
    sendsToday: 1,
    lastSentAt: at,
    version: 1,
  };
  return { entry, events: [requested(entry, input.eventId, input.now)] };
};

/**
 * The same pending address asked again: a new link (new confirmation nonce, 7 more days) in the language and with the
 * text version of this request. The caller checks `canResend` first.
 */
export const resend = (
  entry: WaitlistEntry,
  input: { readonly eventId: string; readonly locale: Locale; readonly consentTextVersion: string; readonly confirm: Pick<Tokens, 'confirmNonce' | 'confirmTokenHash'>; readonly now: Date },
): { entry: WaitlistEntry; events: DomainEvent[] } => {
  const today = day(input.now);
  const next: WaitlistEntry = {
    ...entry,
    ...input.confirm,
    locale: input.locale,
    consentTextVersion: input.consentTextVersion,
    requestedAt: input.now.toISOString(),
    confirmationExpiresAt: new Date(input.now.getTime() + CONFIRMATION_TTL_MS).toISOString(),
    sendDay: today,
    sendsToday: entry.sendDay === today ? entry.sendsToday + 1 : 1,
    lastSentAt: input.now.toISOString(),
    version: entry.version + 1,
  };
  return { entry: next, events: [requested(next, input.eventId, input.now)] };
};

/** Double opt-in done: consent recorded with date, language and text version (RF-LND-ESPERA-003, -004). */
export const confirm = (entry: WaitlistEntry, eventId: string, now: Date): { entry: WaitlistEntry; events: DomainEvent[] } => {
  const confirmedAt = now.toISOString();
  const next: WaitlistEntry = { ...entry, status: 'confirmed', confirmedAt, version: entry.version + 1 };
  return {
    entry: next,
    events: [
      {
        eventId,
        type: 'WaitlistSignupConfirmed',
        major: 1,
        aggregateId: entry.entryId,
        occurredAt: confirmedAt,
        data: { entryId: entry.entryId, locale: entry.locale, consentTextVersion: entry.consentTextVersion, confirmedAt },
      },
    ],
  };
};

export const removed = (entry: WaitlistEntry, reason: RemovalReason, eventId: string, now: Date): DomainEvent => ({
  eventId,
  type: 'WaitlistEntryRemoved',
  major: 1,
  aggregateId: entry.entryId,
  occurredAt: now.toISOString(),
  data: { entryId: entry.entryId, reason },
});
