// User pool adapter of the pre sign-up trigger (ADR-0071, section 4): finds the native user of an e-mail, links a
// first Google sign-in to it, or deletes it when it was never confirmed. Federated users are never returned.
import {
  AdminDeleteUserCommand,
  AdminLinkProviderForUserCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import type { NativeUser, UserDirectory } from '../../inbound/cognito/triggers.ts';

/** The ListUsers filter takes a quoted value; an e-mail never needs a quote, so one is refused rather than escaped. */
const emailFilter = (email: string): string => {
  if (/["\\]/.test(email)) throw new Error('invalid e-mail');
  return `email = "${email}"`;
};

export class CognitoUserDirectory implements UserDirectory {
  private readonly client: CognitoIdentityProviderClient;

  constructor(client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({})) {
    this.client = client;
  }

  async findNativeByEmail(userPoolId: string, email: string): Promise<NativeUser | undefined> {
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: userPoolId, Filter: emailFilter(email), Limit: 10 }));
    const native = (out.Users ?? []).find((user) => user.Username && user.UserStatus !== 'EXTERNAL_PROVIDER');
    if (!native?.Username) return undefined;
    if (native.UserStatus !== 'CONFIRMED') return { username: native.Username, confirmed: false };
    // A confirmed user whose e-mail is not verified (changed after sign-up) does not own it: never linked, never deleted.
    const verified = native.Attributes?.some((attribute) => attribute.Name === 'email_verified' && attribute.Value === 'true');
    return verified ? { username: native.Username, confirmed: true } : undefined;
  }

  async hasAccount(userPoolId: string, email: string): Promise<boolean> {
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: userPoolId, Filter: emailFilter(email), Limit: 1 }));
    return (out.Users ?? []).length > 0;
  }

  async linkGoogle(userPoolId: string, nativeUsername: string, googleSubject: string): Promise<void> {
    await this.client.send(
      new AdminLinkProviderForUserCommand({
        UserPoolId: userPoolId,
        DestinationUser: { ProviderName: 'Cognito', ProviderAttributeValue: nativeUsername },
        SourceUser: { ProviderName: 'Google', ProviderAttributeName: 'Cognito_Subject', ProviderAttributeValue: googleSubject },
      }),
    );
  }

  async deleteUser(userPoolId: string, username: string): Promise<void> {
    await this.client.send(new AdminDeleteUserCommand({ UserPoolId: userPoolId, Username: username }));
  }
}
