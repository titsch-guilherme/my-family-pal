// User pool adapter of the account erasure (RN-IDF-AUTH-010, cr01 IDF-001). The account is the `sub` of its tokens:
// a Google-only account is its federated user; a password account (with or without a Google identity linked to it,
// ADR-0071) is its native user, and deleting it removes the links too.
import { AdminDeleteUserCommand, CognitoIdentityProviderClient, ListUsersCommand } from '@aws-sdk/client-cognito-identity-provider';
import type { SignInDirectory } from '../../../ports/sign-in-directory.ts';

/** A `sub` is a UUID; anything else is refused rather than put in the ListUsers filter. */
const SUBJECT = /^[A-Za-z0-9-]{1,128}$/;

const nameOf = (error: unknown): string | undefined => (error instanceof Error ? error.name : undefined);

export class CognitoSignInDirectory implements SignInDirectory {
  private readonly client: CognitoIdentityProviderClient;
  private readonly userPoolId: string;

  constructor(userPoolId: string, client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({})) {
    this.userPoolId = userPoolId;
    this.client = client;
  }

  async deleteSignIn(userId: string): Promise<'deleted' | 'absent'> {
    if (!SUBJECT.test(userId)) throw new Error('invalid user id');
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: `sub = "${userId}"`, Limit: 2 }));
    const usernames = (out.Users ?? []).flatMap((user) => (user.Username ? [user.Username] : []));
    let deleted = false;
    for (const username of usernames) {
      try {
        await this.client.send(new AdminDeleteUserCommand({ UserPoolId: this.userPoolId, Username: username }));
        deleted = true;
      } catch (error) {
        // Deleted in between (a retried message): nothing left to do.
        if (nameOf(error) !== 'UserNotFoundException') throw error;
      }
    }
    return deleted ? 'deleted' : 'absent';
  }
}
