import { DeleteWebAuthnCredentialCommand, ListWebAuthnCredentialsCommand, type ListWebAuthnCredentialsCommandOutput } from '@aws-sdk/client-cognito-identity-provider';
import type { AwsClientLike } from '@mfp/admin-kit/aws';
import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { OwnPasskeys, Passkey } from '../../../ports/backoffice.ts';

/** Limit of the contract; Cognito has none that short. */
const NAME_LENGTH = 120;

const named = (error: unknown, name: string): boolean => error instanceof Error && error.name === name;

/** Needs the scope `aws.cognito.signin.user.admin` in the operator's token. */
export class CognitoOwnPasskeys implements OwnPasskeys {
  readonly #client: AwsClientLike;

  constructor(client: AwsClientLike) {
    this.#client = client;
  }

  async list(accessToken: string): Promise<ReadonlyArray<Passkey>> {
    const passkeys: Passkey[] = [];
    let token: string | undefined;
    do {
      const page = (await this.#send(new ListWebAuthnCredentialsCommand({ AccessToken: accessToken, NextToken: token }))) as ListWebAuthnCredentialsCommandOutput;
      for (const { CredentialId, FriendlyCredentialName, CreatedAt } of page.Credentials ?? []) {
        passkeys.push({ id: CredentialId ?? '', name: FriendlyCredentialName?.slice(0, NAME_LENGTH) || 'Passkey', createdAt: CreatedAt ?? new Date(0) });
      }
      token = page.NextToken;
    } while (token);
    return passkeys.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async remove(accessToken: string, id: string): Promise<boolean> {
    try {
      await this.#send(new DeleteWebAuthnCredentialCommand({ AccessToken: accessToken, CredentialId: id }));
      return true;
    } catch (error) {
      if (named(error, 'ResourceNotFoundException')) return false;
      throw error;
    }
  }

  async #send(command: object): Promise<unknown> {
    try {
      return await this.#client.send(command);
    } catch (error) {
      // Signed out everywhere: the authorizer still takes the token until it expires, and Cognito no longer does.
      if (named(error, 'NotAuthorizedException')) throw new UnauthorizedError();
      throw error;
    }
  }
}
