// User pool adapter of the E2E test accounts (ADR-0066). Every call is confined to the reserved e-mail domain: the
// filter lists by prefix and each user is checked again before it is returned or deleted, and federated (Google)
// users are never touched.
import {
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
  type UserType,
} from '@aws-sdk/client-cognito-identity-provider';
import { TEST_ACCOUNT_EMAIL_PREFIX, isTestAccountEmail } from '@mfp/contracts';
import type { NewTestAccount, TestAccountDirectory, TestAccountEntry } from '../../../ports/test-accounts.ts';

interface PoolUser extends TestAccountEntry {
  readonly username: string;
}

const attribute = (user: UserType, name: string): string | undefined => user.Attributes?.find((a) => a.Name === name)?.Value;

const poolUser = (user: UserType): PoolUser | undefined => {
  const email = attribute(user, 'email');
  const userId = attribute(user, 'sub');
  if (!user.Username || !userId || !isTestAccountEmail(email) || user.UserStatus === 'EXTERNAL_PROVIDER') return undefined;
  return { username: user.Username, userId, email: email as string, createdAt: user.UserCreateDate ?? new Date(0) };
};

const entry = ({ userId, email, createdAt }: PoolUser): TestAccountEntry => ({ userId, email, createdAt });

export class CognitoTestAccountDirectory implements TestAccountDirectory {
  private readonly client: CognitoIdentityProviderClient;
  private readonly userPoolId: string;

  constructor(userPoolId: string, client: CognitoIdentityProviderClient = new CognitoIdentityProviderClient({})) {
    this.userPoolId = userPoolId;
    this.client = client;
  }

  async create(account: NewTestAccount): Promise<TestAccountEntry> {
    if (!isTestAccountEmail(account.email)) throw new Error('not a test account e-mail');
    const created = await this.client.send(
      new AdminCreateUserCommand({
        UserPoolId: this.userPoolId,
        Username: account.email,
        // No invitation message: the reserved domain receives nothing (RN-IDF-TESTE-002).
        MessageAction: 'SUPPRESS',
        UserAttributes: [
          { Name: 'email', Value: account.email },
          { Name: 'email_verified', Value: 'true' },
          { Name: 'name', Value: account.displayName },
        ],
      }),
    );
    const user = created.User ? poolUser(created.User) : undefined;
    if (!user) throw new Error('the user pool did not return the test account');
    await this.client.send(
      new AdminSetUserPasswordCommand({ UserPoolId: this.userPoolId, Username: user.username, Password: account.password, Permanent: true }),
    );
    return entry(user);
  }

  async find(email: string): Promise<TestAccountEntry | undefined> {
    const user = await this.findUser(email);
    return user ? entry(user) : undefined;
  }

  async list(): Promise<readonly TestAccountEntry[]> {
    return (await this.query(`email ^= "${TEST_ACCOUNT_EMAIL_PREFIX}"`)).map(entry);
  }

  async delete(email: string): Promise<void> {
    const user = await this.findUser(email);
    if (!user) return;
    try {
      await this.client.send(new AdminDeleteUserCommand({ UserPoolId: this.userPoolId, Username: user.username }));
    } catch (error) {
      // Deleted in between: the pool still lists for a moment an account the person has just deleted (DIV-2389).
      if (!(error instanceof Error && error.name === 'UserNotFoundException')) throw error;
    }
  }

  private async findUser(email: string): Promise<PoolUser | undefined> {
    if (!isTestAccountEmail(email)) return undefined;
    return (await this.query(`email = "${email}"`))[0];
  }

  private async query(filter: string): Promise<PoolUser[]> {
    const users: PoolUser[] = [];
    let token: string | undefined;
    do {
      const page = await this.client.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: filter, Limit: 60, PaginationToken: token }));
      for (const user of page.Users ?? []) {
        const found = poolUser(user);
        if (found) users.push(found);
      }
      token = page.PaginationToken;
    } while (token);
    return users;
  }
}
