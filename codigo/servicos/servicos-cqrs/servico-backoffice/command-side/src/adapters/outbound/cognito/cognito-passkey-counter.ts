import { ListWebAuthnCredentialsCommand, type ListWebAuthnCredentialsCommandOutput } from '@aws-sdk/client-cognito-identity-provider';
import type { PasskeyCounter } from '../../../ports/backoffice.ts';
import type { CognitoClientLike } from './cognito-client.ts';

/** Needs the scope `aws.cognito.signin.user.admin` in the operator's token. */
export class CognitoPasskeyCounter implements PasskeyCounter {
  readonly #client: CognitoClientLike;

  constructor(client: CognitoClientLike) {
    this.#client = client;
  }

  async count(accessToken: string): Promise<number> {
    const { Credentials = [] } = (await this.#client.send(new ListWebAuthnCredentialsCommand({ AccessToken: accessToken }))) as ListWebAuthnCredentialsCommandOutput;
    return Credentials.length;
  }
}
