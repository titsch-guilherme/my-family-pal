// Use cases of e-mail and password sign-in (ADR-0071): CMD-SignUpWithPassword, CMD-ResendSignUpCode,
// CMD-RequestPasswordCode, CMD-ConfirmPasswordReset and CMD-ChangePassword. The pool does the rest (sign-in, codes, lockout); the triggers hold it to the same flag.
import {
  SIGN_UP_ISSUED_AT,
  SIGN_UP_SIGNATURE,
  TEST_ACCOUNT_EMAIL_DOMAIN,
  codeRequestSignaturePayload,
  signUpSignaturePayload,
  type CodeRequestKind,
} from '@mfp/contracts';
import { DomainError, ForbiddenError, ValidationError } from '@mfp/service-kit/errors';
import { assertPasswordAllowed } from '../domain/password-policy.ts';
import type { Clock } from '../ports/identity-repository.ts';
import type { AccountNotices, CodeRequestCounter, PasswordAccounts, PasswordSignInFlag, SignUpSigner } from '../ports/password-accounts.ts';

/** RN-IDF-SENHA-008: code requests per e-mail. */
export const MAX_CODE_REQUESTS_PER_HOUR = 5;
export const CODE_WINDOW_MS = 60 * 60 * 1000;
/** RN-IDF-SENHA-005: an account that never confirmed its e-mail is deleted after this. */
export const UNCONFIRMED_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface PasswordSignInDeps {
  readonly accounts: PasswordAccounts;
  readonly enabled: PasswordSignInFlag;
  readonly counter: CodeRequestCounter;
  readonly notices: AccountNotices;
  /** Where a notice that could not be sent goes (never with the address). */
  readonly log?: (entry: Readonly<Record<string, string>>) => void;
  readonly sign: SignUpSigner;
  readonly clock: Clock;
}

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export class TooManyCodeRequestsError extends DomainError {
  constructor() {
    super('too-many-attempts', 'Too many attempts. Wait a few minutes and try again.', 429);
  }
}

/** RF-IDF-SENHA-001 C10: the test accounts' domain is public, so refusing it the same way everywhere reveals nothing. */
const assertNotReserved = (email: string): void => {
  if (email.endsWith(`@${TEST_ACCOUNT_EMAIL_DOMAIN}`)) {
    throw new ValidationError('This e-mail domain is reserved.', [{ pointer: '/email', detail: 'reserved-domain' }]);
  }
};

const errorName = (error: unknown): string => (error instanceof Error ? error.name : 'unknown');

const disabled = () => new ForbiddenError('E-mail and password sign-in is disabled in this environment.', 'password-sign-in-disabled');

export const createPasswordSignInHandlers = (deps: PasswordSignInDeps) => {
  const requireEnabled = async () => {
    if (!(await deps.enabled())) throw disabled();
  };

  /**
   * Counts by a keyed hash of the e-mail: the table never holds the address. A sliding hour (cr01 IDF-015): the requests
   * of the current clock hour plus the previous hour's, weighted by how much of it is still inside the last 60 minutes.
   * A fixed hour alone let 5 requests at the end of one hour and 5 more at the start of the next go through.
   */
  const admitCode = async (email: string) => {
    const now = deps.clock.now().getTime();
    const elapsed = now % CODE_WINDOW_MS;
    const windowStart = new Date(now - elapsed);
    const previousStart = new Date(windowStart.getTime() - CODE_WINDOW_MS);
    const key = await deps.sign(`mfp-code-limit:v1:${email}`);
    const [current, previous] = await Promise.all([deps.counter.hit(key, windowStart, CODE_WINDOW_MS), deps.counter.count(key, previousStart)]);
    const estimate = current + previous * ((CODE_WINDOW_MS - elapsed) / CODE_WINDOW_MS);
    if (estimate > MAX_CODE_REQUESTS_PER_HOUR) throw new TooManyCodeRequestsError();
  };

  /** Client metadata the custom message trigger checks before it sends a resend or reset code (DEC-353). */
  const signedRequest = async (kind: CodeRequestKind, email: string): Promise<Record<string, string>> => {
    const issuedAt = String(deps.clock.now().getTime());
    return { [SIGN_UP_ISSUED_AT]: issuedAt, [SIGN_UP_SIGNATURE]: await deps.sign(codeRequestSignaturePayload(kind, email, issuedAt)) };
  };

  /** Same limit and same answer as the sign-up code; the reserved test domain is refused like at sign-up. */
  const requestCode = async (kind: CodeRequestKind, rawEmail: string, send: (email: string, metadata: Record<string, string>) => Promise<void>) => {
    await requireEnabled();
    const email = normalizeEmail(rawEmail);
    assertNotReserved(email);
    await admitCode(email);
    await send(email, await signedRequest(kind, email));
    return { codeSent: true as const };
  };

  return {
    /**
     * RN-IDF-SENHA-005: the daily routine. Runs whatever the flag says, so accounts created while it was on are not kept
     * forever after it is turned off.
     */
    purgeUnconfirmed: () => deps.accounts.purgeUnconfirmed(new Date(deps.clock.now().getTime() - UNCONFIRMED_TTL_MS)),

    /** RF-IDF-SENHA-002 C04: "Reenviar código"; the same answer whether or not there is an account to confirm. */
    resendSignUpCode: (body: { email: string }): Promise<{ codeSent: true }> =>
      requestCode('resend', body.email, (email, metadata) => deps.accounts.resendSignUpCode(email, metadata)),

    /** RF-IDF-SENHA-004 C01, C02: "Esqueci minha senha"; the same answer whether or not the account exists (RN-IDF-SENHA-007). */
    requestPasswordCode: (body: { email: string }): Promise<{ codeSent: true }> =>
      requestCode('reset', body.email, (email, metadata) => deps.accounts.requestPasswordCode(email, metadata)),

    /** RF-IDF-SENHA-001: the answer is the same whether or not the e-mail has an account (RN-IDF-SENHA-003). */
    signUp: async (body: { email: string; password: string; displayName: string; locale: string }): Promise<{ codeSent: true }> => {
      await requireEnabled();
      const email = normalizeEmail(body.email);
      assertNotReserved(email);
      assertPasswordAllowed(body.password, email, '/password');
      await admitCode(email);
      const issuedAt = String(deps.clock.now().getTime());
      const signature = await deps.sign(signUpSignaturePayload(email, issuedAt));
      const outcome = await deps.accounts.signUp({
        email,
        password: body.password,
        displayName: body.displayName,
        locale: body.locale,
        clientMetadata: { [SIGN_UP_ISSUED_AT]: issuedAt, [SIGN_UP_SIGNATURE]: signature },
      });
      // `exists`: no hint on the screen; the owner gets the "you already have an account" e-mail, which counted in the
      // code limit above (RN-IDF-SENHA-003, -008). A failed send changes nothing in the answer.
      if (outcome === 'exists') {
        await deps.notices.accountExists(email, body.locale).catch((error: unknown) => {
          (deps.log ?? ((entry) => console.warn(JSON.stringify(entry))))({ level: 'warn', msg: 'account exists e-mail not sent', reason: errorName(error) });
        });
      }
      return { codeSent: true };
    },

    /** RF-IDF-SENHA-004: new password with the e-mailed code; every open session ends (RN-IDF-SENHA-013). */
    confirmReset: async (body: { email: string; code: string; password: string }): Promise<{ passwordReset: true }> => {
      await requireEnabled();
      const email = normalizeEmail(body.email);
      assertPasswordAllowed(body.password, email, '/password');
      await deps.accounts.confirmReset(email, body.code, body.password);
      await deps.accounts.signOutEverywhere(email);
      return { passwordReset: true };
    },

    /** RF-IDF-SENHA-007: the app signs in again with the new password; other devices are signed out (RN-IDF-SENHA-013). */
    changePassword: async (
      caller: { email: string; accessToken: string },
      body: { currentPassword: string; newPassword: string },
    ): Promise<{ passwordChanged: true }> => {
      await requireEnabled();
      const email = normalizeEmail(caller.email);
      assertPasswordAllowed(body.newPassword, email, '/newPassword');
      await deps.accounts.changePassword(caller.accessToken, body.currentPassword, body.newPassword);
      // By the token, not the e-mail: exactly the account that changed its password.
      await deps.accounts.signOutWithToken(caller.accessToken);
      return { passwordChanged: true };
    },
  };
};

export type PasswordSignInHandlers = ReturnType<typeof createPasswordSignInHandlers>;
