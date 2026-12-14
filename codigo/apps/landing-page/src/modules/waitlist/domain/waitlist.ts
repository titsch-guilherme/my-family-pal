// Waitlist of the landing (CAP-LND-ESPERA, ADR-0037): only the email and the page language are collected
// (RN-LND-ESPERA-003); double opt-in by a link valid for 7 days (RN-LND-ESPERA-005); the answer is the same for a
// new or an existing email (RN-LND-ESPERA-009); leaving deletes the email at once (RN-LND-ESPERA-007).

export type Locale = 'en-US' | 'pt-BR';

/** Version of the text shown next to the field, recorded with the consent (RF-LND-ESPERA-003). */
export const CONSENT_TEXT_VERSION = 'wl-2026-12-08';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  return email.length >= 3 && email.length <= 254 && EMAIL.test(email);
}

/** Token of the email links, read from the fragment `#t=<token>` (never sent to a server log or to analytics). */
const TOKEN = /^[A-Za-z0-9_-]{22,128}$/;

export function parseLinkToken(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const token = params.get('t');
  return token && TOKEN.test(token) ? token : null;
}

export interface JoinRequest {
  readonly email: string;
  readonly locale: Locale;
  readonly consentTextVersion: string;
}

export type JoinOutcome = { readonly kind: 'sent'; readonly email: string } | { readonly kind: 'invalid' } | { readonly kind: 'closed' } | { readonly kind: 'error' };
export type ConfirmOutcome = 'confirmed' | 'unavailable' | 'closed' | 'error';
/** `incomplete`: the link has no valid token (cut or edited), so nothing was removed. */
export type LeaveOutcome = 'left' | 'incomplete' | 'error';

/** Port to `servico-lista-de-espera`. Technical failures throw; business answers are values. */
export interface WaitlistGateway {
  join(request: JoinRequest): Promise<'accepted' | 'closed'>;
  confirm(token: string): Promise<'confirmed' | 'unavailable'>;
  leave(token: string): Promise<void>;
}
