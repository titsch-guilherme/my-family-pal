import { CONSENT_TEXT_VERSION, isValidEmail, normalizeEmail, type ConfirmOutcome, type JoinOutcome, type LeaveOutcome, type Locale, type WaitlistGateway } from '../domain/waitlist.ts';

/** CMD-JoinWaitlist: invalid emails never leave the browser (RF-LND-ESPERA-002 "E-mail inválido"). */
export function createJoinWaitlist(gateway: WaitlistGateway) {
  return async (rawEmail: string, locale: Locale): Promise<JoinOutcome> => {
    if (!isValidEmail(rawEmail)) return { kind: 'invalid' };
    const email = normalizeEmail(rawEmail);
    try {
      const result = await gateway.join({ email, locale, consentTextVersion: CONSENT_TEXT_VERSION });
      return result === 'closed' ? { kind: 'closed' } : { kind: 'sent', email };
    } catch {
      return { kind: 'error' };
    }
  };
}

/** CMD-ConfirmWaitlistEmail: a missing or malformed token is the same as an expired link. */
export function createConfirmWaitlistEmail(gateway: WaitlistGateway) {
  return async (token: string | null): Promise<ConfirmOutcome> => {
    if (!token) return 'unavailable';
    try {
      return await gateway.confirm(token);
    } catch {
      return 'error';
    }
  };
}

/**
 * CMD-LeaveWaitlist: unknown or reused tokens get the same success (RF-LND-ESPERA-005 "Link usado de novo").
 * A link without a valid token removed nothing, so it never claims the email was deleted (cr01 LND-004).
 */
export function createLeaveWaitlist(gateway: WaitlistGateway) {
  return async (token: string | null): Promise<LeaveOutcome> => {
    if (!token) return 'incomplete';
    try {
      await gateway.leave(token);
      return 'left';
    } catch {
      return 'error';
    }
  };
}
