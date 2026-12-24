import { ListWebAuthnCredentialsCommand, type ListWebAuthnCredentialsCommandOutput } from '@aws-sdk/client-cognito-identity-provider';
import type { AwsClientLike } from '@mfp/admin-kit/aws';
import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { PasskeyCounter } from '../../../ports/backoffice.ts';

/** Needs the scope `aws.cognito.signin.user.admin` in the operator's token. */
export class CognitoPasskeyCounter implements PasskeyCounter {
  readonly #client: AwsClientLike;

  constructor(client: AwsClientLike) {
    this.#client = client;
  }

  async count(accessToken: string): Promise<number> {
    try {
      const { Credentials = [] } = (await this.#client.send(new ListWebAuthnCredentialsCommand({ AccessToken: accessToken }))) as ListWebAuthnCredentialsCommandOutput;
      return Credentials.length;
    } catch (error) {
      // Signed out everywhere: the authorizer still takes the token until it expires, and Cognito no longer does.
      if (error instanceof Error && error.name === 'NotAuthorizedException') throw new UnauthorizedError();
      throw error;
    }
  }
}
