// User pool adapter of the account erasure (RN-IDF-AUTH-010, cr01 IDF-001) and of the end of its sessions (RF-BKO-ACAO-003). The account is the `sub` of its tokens:
// a Google-only account is its federated user; a password account (with or without a Google identity linked to it,
// ADR-0071) is its native user, and deleting it removes the links too.
import { AdminDeleteUserCommand, AdminUserGlobalSignOutCommand, CognitoIdentityProviderClient, ListUsersCommand } from '@aws-sdk/client-cognito-identity-provider';
import type { SessionDirectory, SignInDirectory } from '../../../ports/sign-in-directory.ts';

/** A `sub` is a UUID; anything else is refused rather than put in the ListUsers filter. */
const SUBJECT = /^[A-Za-z0-9-]{1,128}$/;

const nameOf = (error: unknown): string | undefined => (error instanceof Error ? error.name : undefined);

export class CognitoSignInDirectory implements SignInDirectory, SessionDirectory {
  private readonly client: CognitoIdentityProviderClient;
  private readonly userPoolId: string;

  constructor(userPoolId: string, client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({})) {
    this.userPoolId = userPoolId;
    this.client = client;
  }

  async deleteSignIn(userId: string): Promise<'deleted' | 'absent'> {
    const deleted = await this.#forEachUser(userId, async (user) => void (await this.client.send(new AdminDeleteUserCommand(user))));
    return deleted > 0 ? 'deleted' : 'absent';
  }

  async endSessions(userId: string): Promise<void> {
    await this.#forEachUser(userId, async (user) => void (await this.client.send(new AdminUserGlobalSignOutCommand(user))));
  }

  /** How many users of the pool the account had when `act` ran. */
  async #forEachUser(userId: string, act: (user: { UserPoolId: string; Username: string }) => Promise<void>): Promise<number> {
    if (!SUBJECT.test(userId)) throw new Error('invalid user id');
    const out = await this.client.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: `sub = "${userId}"`, Limit: 2 }));
    let done = 0;
    for (const { Username } of out.Users ?? []) {
      if (!Username) continue;
      try {
        await act({ UserPoolId: this.userPoolId, Username });
        done += 1;
      } catch (error) {
        // Deleted in between (a retried message): nothing left to do.
        if (nameOf(error) !== 'UserNotFoundException') throw error;
      }
    }
    return done;
  }
}
