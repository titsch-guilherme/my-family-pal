// User pool adapter of e-mail and password sign-in (ADR-0071). The public calls (`SignUp`, `ConfirmForgotPassword`,
// `ChangePassword`) use the web-app client (no secret); `AdminUserGlobalSignOut` needs the function's role. Cognito
// errors become the stable codes of `PasswordAccounts`; nothing here logs a password or a code.
import {
  AdminUserGlobalSignOutCommand,
  ChangePasswordCommand,
  CognitoIdentityProviderClient,
  ConfirmForgotPasswordCommand,
  GlobalSignOutCommand,
  ListUsersCommand,
  SignUpCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { DomainError } from '@mfp/service-kit/errors';
import type { NewPasswordAccount, PasswordAccounts } from '../../../ports/password-accounts.ts';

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

export class CognitoPasswordAccounts implements PasswordAccounts {
  private readonly client: CognitoIdentityProviderClient;
  private readonly userPoolId: string;
  private readonly clientId: string;

  constructor(userPoolId: string, clientId: string, client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({})) {
    this.userPoolId = userPoolId;
    this.clientId = clientId;
    this.client = client;
  }

  async signUp(account: NewPasswordAccount): Promise<'created' | 'exists'> {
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
      return 'created';
    } catch (error) {
      if (nameOf(error) === 'UsernameExistsException') return 'exists';
      // The pre sign-up trigger refuses a second user for an e-mail with an account (RN-IDF-SENHA-010).
      if (nameOf(error) === 'UserLambdaValidationException' && /account exists/i.test(messageOf(error))) return 'exists';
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
    if (/["\\]/.test(email)) throw new Error('invalid e-mail');
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: `email = "${email}"`, Limit: 10 }));
    // Only users with a password: a Google user (EXTERNAL_PROVIDER) of the same e-mail is a different account.
    const natives = (out.Users ?? []).filter((user) => user.Username && user.UserStatus !== 'EXTERNAL_PROVIDER');
    for (const user of natives) {
      await this.client.send(new AdminUserGlobalSignOutCommand({ UserPoolId: this.userPoolId, Username: user.Username }));
    }
  }

  async signOutWithToken(accessToken: string): Promise<void> {
    await this.client.send(new GlobalSignOutCommand({ AccessToken: accessToken }));
  }
}
