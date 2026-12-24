import {
  AdminGetUserCommand,
  AdminListGroupsForUserCommand,
  type AdminGetUserCommandOutput,
  type AdminListGroupsForUserCommandOutput,
  type AttributeType,
} from '@aws-sdk/client-cognito-identity-provider';
import type { Operator, OperatorRole, OperatorStatus } from '../operator.ts';
import type { OperatorAccounts } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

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
export const groupOf = (role: OperatorRole): string => (role === 'read-only' ? 'viewer' : role);

export const attribute = (attributes: ReadonlyArray<AttributeType> | undefined, name: string): string | undefined => attributes?.find((a) => a.Name === name)?.Value;

const statusOf = (user: AdminGetUserCommandOutput): OperatorStatus => {
  if (!user.Enabled) return 'deactivated';
  return user.UserStatus === 'CONFIRMED' ? 'active' : 'invited';
};

/** An operator and its user name in the pool, which is the `sub` (sign-in by e-mail). */
export interface Account {
  readonly username: string;
  readonly operator: Operator;
}

/** Reads the operators' pool. Needs `cognito-idp:AdminGetUser` and `AdminListGroupsForUser` on it. */
export class CognitoOperatorAccounts implements OperatorAccounts {
  readonly #client: AwsClientLike;
  readonly #pool: string;

  constructor(client: AwsClientLike, userPoolId: string) {
    this.#client = client;
    this.#pool = userPoolId;
  }

  async ofAccount(subject: string): Promise<Operator | undefined> {
    return (await this.account(subject))?.operator;
  }

  async account(username: string): Promise<Account | undefined> {
    let user: AdminGetUserCommandOutput;
    try {
      user = (await this.#client.send(new AdminGetUserCommand({ UserPoolId: this.#pool, Username: username }))) as AdminGetUserCommandOutput;
    } catch (error) {
      if (error instanceof Error && error.name === 'UserNotFoundException') return undefined;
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
}
