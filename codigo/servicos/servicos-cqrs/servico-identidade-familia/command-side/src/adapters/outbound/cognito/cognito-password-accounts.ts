// User pool adapter of e-mail and password sign-in (ADR-0071). The public calls (`SignUp`, `ConfirmForgotPassword`,
// `ChangePassword`) use the web-app client (no secret); `ListUsers`, `AdminDeleteUser` and `AdminUserGlobalSignOut` need
// the function's role. Cognito
// errors become the stable codes of `PasswordAccounts`; nothing here logs a password or a code.
import {
  AdminDeleteUserCommand,
  AdminUserGlobalSignOutCommand,
  ChangePasswordCommand,
  CognitoIdentityProviderClient,
  ConfirmForgotPasswordCommand,
  ForgotPasswordCommand,
  GlobalSignOutCommand,
  ListUsersCommand,
  ResendConfirmationCodeCommand,
  SignUpCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { DomainError } from '@mfp/service-kit/errors';
import type { NewPasswordAccount, PasswordAccounts, PurgeResult } from '../../../ports/password-accounts.ts';

/**
 * An unconfirmed user younger than this is kept: otherwise someone who signs up right after the owner would replace
 * the owner's sign-up, and the code the owner gets would confirm that person's password.
 */
export const UNCONFIRMED_REPLACE_AFTER_MS = 15 * 60 * 1000;

/**
 * A global sign-out ends every session started up to the second it ran, and Cognito counts in whole seconds: a sign-in
 * in that same second is born revoked, and the person is sent to the sign-in page at the next refresh (DIV-2885). The
 * app signs in again as soon as the command answers, so the answer waits for the second to turn.
 */
export const SIGN_OUT_SETTLE_MS = 1100;

const sleep = (ms: number) => new Promise<void>((resolve) => void setTimeout(resolve, ms));

const nameOf = (error: unknown): string => (error instanceof Error ? error.name : '');
const messageOf = (error: unknown): string => (error instanceof Error ? error.message : '');

/** Maps what the person can act on; anything else goes up as an internal error. */
export const mapCognitoError = (error: unknown): unknown => {
  switch (nameOf(error)) {
    case 'CodeMismatchException':
      return new DomainError('code-mismatch', 'The code is not correct.', 400);
    case 'ExpiredCodeException':
      return new DomainError('code-expired', 'The code expired. Ask for a new one.', 400);
    case 'InvalidPasswordException':
      return new DomainError('password-length', 'The password does not meet the password rules.', 400);
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return new DomainError('too-many-attempts', 'Too many attempts. Wait a few minutes and try again.', 429);
    case 'UserLambdaValidationException': {
      // The triggers' own refusals (ADR-0071).
      const message = messageOf(error);
      if (/not invited/i.test(message)) return new DomainError('dev-not-invited', 'This environment is for invited people only.', 403);
      if (/disabled/i.test(message)) return new DomainError('password-sign-in-disabled', 'E-mail and password sign-in is disabled in this environment.', 403);
      return error;
    }
    default:
      return error;
  }
};

/** No account to send a code to: the same answer as a sent code. */
const QUIET_CODE_ERRORS = new Set(['UserNotFoundException', 'InvalidParameterException', 'NotAuthorizedException']);
/** Only an existing account gets these; logged, and still the same answer. */
const LOGGED_CODE_ERRORS = new Set(['LimitExceededException', 'CodeDeliveryFailureException']);

type Log = (entry: Readonly<Record<string, string>>) => void;
const defaultLog: Log = (entry) => console.warn(JSON.stringify(entry));

export class CognitoPasswordAccounts implements PasswordAccounts {
  private readonly client: CognitoIdentityProviderClient;
  private readonly userPoolId: string;
  private readonly clientId: string;

  private readonly now: () => Date;
  private readonly log: Log;
  private readonly pause: (ms: number) => Promise<void>;

  constructor(
    userPoolId: string,
    clientId: string,
    client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({}),
    now: () => Date = () => new Date(),
    log: Log = defaultLog,
    pause: (ms: number) => Promise<void> = sleep,
  ) {
    this.pause = pause;
    this.now = now;
    this.log = log;
    this.userPoolId = userPoolId;
    this.clientId = clientId;
    this.client = client;
  }

  async signUp(account: NewPasswordAccount): Promise<'created' | 'exists' | 'pending'> {
    if (await this.trySignUp(account)) return 'created';
    // An unconfirmed user of this e-mail never proved it owns the mailbox. Left in place, it would keep the e-mail
    // with someone else's password: the owner's sign-up would answer `exists`, and confirming that user with a resent
    // code would hand the account to whoever created it. The new sign-up replaces it, and only the mailbox owner can
    // confirm (pre-account takeover, review of PR 129).
    const cutoff = this.now().getTime() - UNCONFIRMED_REPLACE_AFTER_MS;
    const natives = await this.nativeUsers(account.email);
    const unconfirmed = natives.filter((user) => user.UserStatus === 'UNCONFIRMED');
    // A confirmed password user, or none at all (a Google user, refused by the trigger): the account exists.
    if (unconfirmed.length === 0 || natives.some((user) => user.UserStatus !== 'UNCONFIRMED')) return 'exists';
    // A recent unconfirmed sign-up stays (no hint on the screen, and no "you already have an account" e-mail).
    if (unconfirmed.some((user) => !user.created || user.created.getTime() > cutoff)) return 'pending';
    for (const user of unconfirmed) {
      await this.client.send(new AdminDeleteUserCommand({ UserPoolId: this.userPoolId, Username: user.Username }));
    }
    return (await this.trySignUp(account)) ? 'created' : 'exists';
  }

  /** `false` when the e-mail already has a user (or the pre sign-up trigger says it has an account). */
  private async trySignUp(account: NewPasswordAccount): Promise<boolean> {
    try {
      await this.client.send(
        new SignUpCommand({
          ClientId: this.clientId,
          Username: account.email,
          Password: account.password,
          UserAttributes: [
            { Name: 'email', Value: account.email },
            { Name: 'name', Value: account.displayName },
            { Name: 'locale', Value: account.locale },
          ],
          ClientMetadata: { ...account.clientMetadata },
        }),
      );
      return true;
    } catch (error) {
      if (nameOf(error) === 'UsernameExistsException') return false;
      // The pre sign-up trigger refuses a second user for an e-mail with an account (RN-IDF-SENHA-010).
      if (nameOf(error) === 'UserLambdaValidationException' && /account exists/i.test(messageOf(error))) return false;
      throw mapCognitoError(error);
    }
  }

  /** Users of this e-mail with a password: a Google user (EXTERNAL_PROVIDER) of the same e-mail is a different account. */
  private async nativeUsers(email: string): Promise<{ Username: string; UserStatus: string | undefined; created: Date | undefined }[]> {
    if (/["\\]/.test(email)) throw new Error('invalid e-mail');
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: `email = "${email}"`, Limit: 10 }));
    return (out.Users ?? []).flatMap((user) =>
      user.Username && user.UserStatus !== 'EXTERNAL_PROVIDER' ? [{ Username: user.Username, UserStatus: user.UserStatus, created: user.UserCreateDate }] : [],
    );
  }

  /**
   * RN-IDF-SENHA-005: daily, users that never confirmed their e-mail within 7 days are deleted and the e-mail is free
   * again. Only `UNCONFIRMED` users are listed: a Google user (`EXTERNAL_PROVIDER`) or a confirmed one never is. One
   * failed delete does not stop the others; the next run tries again.
   */
  async purgeUnconfirmed(createdBefore: Date): Promise<PurgeResult> {
    let listed = 0;
    let deleted = 0;
    let failed = 0;
    let token: string | undefined;
    do {
      const page = await this.client.send(
        new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: 'cognito:user_status = "UNCONFIRMED"', Limit: 60, ...(token ? { PaginationToken: token } : {}) }),
      );
      for (const user of page.Users ?? []) {
        listed += 1;
        if (!user.Username || user.UserStatus !== 'UNCONFIRMED' || !user.UserCreateDate || user.UserCreateDate.getTime() >= createdBefore.getTime()) continue;
        try {
          await this.client.send(new AdminDeleteUserCommand({ UserPoolId: this.userPoolId, Username: user.Username }));
          deleted += 1;
        } catch (error) {
          // Already gone (the owner signed up again and replaced it) is not a failure.
          if (nameOf(error) !== 'UserNotFoundException') failed += 1;
        }
      }
      token = page.PaginationToken;
    } while (token);
    return { listed, deleted, failed };
  }

  async resendSignUpCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void> {
    await this.quietly(() => this.client.send(new ResendConfirmationCodeCommand({ ClientId: this.clientId, Username: email, ClientMetadata: { ...clientMetadata } })));
  }

  async requestPasswordCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void> {
    await this.quietly(() => this.client.send(new ForgotPasswordCommand({ ClientId: this.clientId, Username: email, ClientMetadata: { ...clientMetadata } })));
  }

  /**
   * A code request answers the same whether or not there is an account to send it to (RN-IDF-SENHA-003, -007): no user,
   * an account already confirmed, a Google-only user or no verified e-mail are not errors for the caller. Cognito's own
   * per-user limit and a failed delivery only happen when the account exists, so they are not errors either: they go to
   * the log, without the e-mail, and the caller gets the same answer (security review of PR 144).
   */
  private async quietly(send: () => Promise<unknown>): Promise<void> {
    try {
      await send();
    } catch (error) {
      const name = nameOf(error);
      if (QUIET_CODE_ERRORS.has(name)) return;
      if (LOGGED_CODE_ERRORS.has(name)) {
        this.log({ level: 'warn', msg: 'code e-mail not sent', reason: name });
        return;
      }
      throw mapCognitoError(error);
    }
  }

  async confirmReset(email: string, code: string, password: string): Promise<void> {
    try {
      await this.client.send(new ConfirmForgotPasswordCommand({ ClientId: this.clientId, Username: email, ConfirmationCode: code, Password: password }));
    } catch (error) {
      // An e-mail without an account answers as a wrong code (RN-IDF-SENHA-007).
      if (nameOf(error) === 'UserNotFoundException') throw new DomainError('code-mismatch', 'The code is not correct.', 400);
      throw mapCognitoError(error);
    }
  }

  async changePassword(accessToken: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      await this.client.send(new ChangePasswordCommand({ AccessToken: accessToken, PreviousPassword: currentPassword, ProposedPassword: newPassword }));
    } catch (error) {
      if (nameOf(error) === 'NotAuthorizedException') throw new DomainError('current-password-incorrect', 'The current password is not correct.', 400);
      throw mapCognitoError(error);
    }
  }

  async signOutEverywhere(email: string): Promise<void> {
    for (const user of await this.nativeUsers(email)) {
      await this.client.send(new AdminUserGlobalSignOutCommand({ UserPoolId: this.userPoolId, Username: user.Username }));
    }
    await this.pause(SIGN_OUT_SETTLE_MS);
  }

  async signOutWithToken(accessToken: string): Promise<void> {
    await this.client.send(new GlobalSignOutCommand({ AccessToken: accessToken }));
    await this.pause(SIGN_OUT_SETTLE_MS);
  }
}
