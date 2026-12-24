import {
  AdminAddUserToGroupCommand,
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminDisableUserCommand,
  AdminGetUserCommand,
  AdminListGroupsForUserCommand,
  AdminRemoveUserFromGroupCommand,
  AdminUserGlobalSignOutCommand,
  ListUsersCommand,
  type AdminCreateUserCommandOutput,
  type AdminGetUserCommandOutput,
  type AdminListGroupsForUserCommandOutput,
  type AttributeType,
  type ListUsersCommandOutput,
} from '@aws-sdk/client-cognito-identity-provider';
import { ConflictError } from '@mfp/service-kit/errors';
import type { Operator, OperatorRole, OperatorStatus } from '../../../domain/operator.ts';
import type { Invitation, OperatorDirectory } from '../../../ports/backoffice.ts';
import type { CognitoClientLike } from './cognito-client.ts';

/**
 * Keeps the `operatorId` of an account created again by a reset of the factors, when it no longer is the `sub`. Not
 * writable by the app clients (`mfp-<env>-backoffice-identity`).
 */
export const OPERATOR_ID_ATTRIBUTE = 'custom:operator_id';

/** Groups of the pool (ADR-0060 §5) and roles of the contracts: the reading role has a different name in each. */
const ROLE_OF_GROUP: Readonly<Record<string, OperatorRole>> = {
  'platform-admin': 'platform-admin',
  support: 'support',
  'catalog-curator': 'catalog-curator',
  viewer: 'read-only',
};
const groupOf = (role: OperatorRole): string => (role === 'read-only' ? 'viewer' : role);

const attribute = (attributes: ReadonlyArray<AttributeType> | undefined, name: string): string | undefined => attributes?.find((a) => a.Name === name)?.Value;
const isNamed = (error: unknown, name: string): boolean => error instanceof Error && error.name === name;

const statusOf = (user: AdminGetUserCommandOutput): OperatorStatus => {
  if (!user.Enabled) return 'deactivated';
  return user.UserStatus === 'CONFIRMED' ? 'active' : 'invited';
};

/** An operator and its user name in the pool, which is the `sub` (sign-in by e-mail). */
interface Account {
  readonly username: string;
  readonly operator: Operator;
}

/** The operators' pool of the environment. Uses only the `Admin*` calls and `ListUsers`, limited by IAM to this pool. */
export class CognitoOperatorDirectory implements OperatorDirectory {
  readonly #client: CognitoClientLike;
  readonly #pool: string;

  constructor(client: CognitoClientLike, userPoolId: string) {
    this.#client = client;
    this.#pool = userPoolId;
  }

  async ofAccount(subject: string): Promise<Operator | undefined> {
    return (await this.#byUsername(subject))?.operator;
  }

  /** By user name or by the `operatorId` an account got when it was created again. */
  async find(operatorId: string): Promise<Operator | undefined> {
    return (await this.#account(operatorId))?.operator;
  }

  async list(): Promise<ReadonlyArray<Operator>> {
    const accounts = await Promise.all((await this.#usernames()).map((username) => this.#byUsername(username)));
    // An account without a role has no access, and the contract has no way to show it.
    return accounts.flatMap((account) => (account && account.operator.roles.length > 0 ? [account.operator] : []));
  }

  async invite({ email, name, roles }: Invitation): Promise<Operator> {
    return this.#create(email, name, roles);
  }

  async setRoles(operator: Operator, roles: ReadonlyArray<OperatorRole>): Promise<void> {
    const username = await this.#usernameOf(operator);
    // Adds before removing: a failure halfway leaves the operator with a role.
    for (const role of roles.filter((r) => !operator.roles.includes(r))) await this.#addToGroup(username, role);
    for (const role of operator.roles.filter((r) => !roles.includes(r))) {
      await this.#client.send(new AdminRemoveUserFromGroupCommand({ UserPoolId: this.#pool, Username: username, GroupName: groupOf(role) }));
    }
  }

  async deactivate(operator: Operator): Promise<void> {
    const username = await this.#usernameOf(operator);
    await this.#client.send(new AdminDisableUserCommand({ UserPoolId: this.#pool, Username: username }));
    await this.#signOut(username);
  }

  /** An administrator cannot delete the passkeys of someone else in Cognito, so the account is created again. */
  async resetFactors(operator: Operator): Promise<Operator> {
    return this.reactivate(operator, operator);
  }

  async reactivate(operator: Operator, { name, roles }: Invitation): Promise<Operator> {
    await this.#client.send(new AdminDeleteUserCommand({ UserPoolId: this.#pool, Username: await this.#usernameOf(operator) }));
    return this.#create(operator.email, name, roles, operator.operatorId);
  }

  async signOutEverywhere(operator: Operator): Promise<void> {
    await this.#signOut(await this.#usernameOf(operator));
  }

  async #create(email: string, name: string, roles: ReadonlyArray<OperatorRole>, operatorId?: string): Promise<Operator> {
    let created: AdminCreateUserCommandOutput;
    try {
      created = (await this.#client.send(
        new AdminCreateUserCommand({
          UserPoolId: this.#pool,
          Username: email,
          DesiredDeliveryMediums: ['EMAIL'],
          UserAttributes: [
            { Name: 'email', Value: email },
            { Name: 'email_verified', Value: 'true' },
            { Name: 'name', Value: name },
            ...(operatorId ? [{ Name: OPERATOR_ID_ATTRIBUTE, Value: operatorId }] : []),
          ],
        }),
      )) as AdminCreateUserCommandOutput;
    } catch (error) {
      if (isNamed(error, 'UsernameExistsException')) throw new ConflictError('Este e-mail já é de um operador.', 'operator_already_exists');
      throw error;
    }
    const username = created.User?.Username as string;
    try {
      for (const role of roles) await this.#addToGroup(username, role);
    } catch (error) {
      // Without its roles the account is of no use and would keep the e-mail from being invited again.
      await this.#client.send(new AdminDeleteUserCommand({ UserPoolId: this.#pool, Username: username }));
      throw error;
    }
    return { operatorId: operatorId ?? username, name, email, roles, status: 'invited', totp: false, invitedAt: created.User?.UserCreateDate ?? new Date() };
  }

  async #account(operatorId: string): Promise<Account | undefined> {
    const direct = await this.#byUsername(operatorId);
    if (direct) return direct;
    // Cognito does not search by a custom attribute; the team is small.
    for (const { username, id } of await this.#users()) if (id === operatorId) return this.#byUsername(username);
    return undefined;
  }

  async #byUsername(username: string): Promise<Account | undefined> {
    let user: AdminGetUserCommandOutput;
    try {
      user = (await this.#client.send(new AdminGetUserCommand({ UserPoolId: this.#pool, Username: username }))) as AdminGetUserCommandOutput;
    } catch (error) {
      if (isNamed(error, 'UserNotFoundException')) return undefined;
      throw error;
    }
    const { Groups = [] } = (await this.#client.send(
      new AdminListGroupsForUserCommand({ UserPoolId: this.#pool, Username: username, Limit: 60 }),
    )) as AdminListGroupsForUserCommandOutput;
    const email = attribute(user.UserAttributes, 'email') ?? '';
    const status = statusOf(user);
    return {
      username: user.Username as string,
      operator: {
        operatorId: attribute(user.UserAttributes, OPERATOR_ID_ATTRIBUTE) ?? (user.Username as string),
        // The first administrator comes from the IaC, which only knows the e-mail.
        name: attribute(user.UserAttributes, 'name') || (email.split('@')[0] as string),
        email,
        roles: Groups.flatMap((group) => ROLE_OF_GROUP[group.GroupName ?? ''] ?? []),
        status,
        totp: user.UserMFASettingList?.includes('SOFTWARE_TOKEN_MFA') ?? false,
        invitedAt: status === 'invited' ? user.UserCreateDate : undefined,
      },
    };
  }

  async #users(): Promise<ReadonlyArray<{ readonly username: string; readonly id: string | undefined }>> {
    const users: { username: string; id: string | undefined }[] = [];
    let token: string | undefined;
    do {
      const page = (await this.#client.send(new ListUsersCommand({ UserPoolId: this.#pool, PaginationToken: token }))) as ListUsersCommandOutput;
      for (const user of page.Users ?? []) users.push({ username: user.Username as string, id: attribute(user.Attributes, OPERATOR_ID_ATTRIBUTE) });
      token = page.PaginationToken;
    } while (token);
    return users;
  }

  async #usernames(): Promise<ReadonlyArray<string>> {
    return (await this.#users()).map((user) => user.username);
  }

  async #usernameOf(operator: Operator): Promise<string> {
    const account = await this.#account(operator.operatorId);
    if (!account) throw new Error('The operator is no longer in the pool.');
    return account.username;
  }

  async #addToGroup(username: string, role: OperatorRole): Promise<void> {
    await this.#client.send(new AdminAddUserToGroupCommand({ UserPoolId: this.#pool, Username: username, GroupName: groupOf(role) }));
  }

  async #signOut(username: string): Promise<void> {
    await this.#client.send(new AdminUserGlobalSignOutCommand({ UserPoolId: this.#pool, Username: username }));
  }
}
