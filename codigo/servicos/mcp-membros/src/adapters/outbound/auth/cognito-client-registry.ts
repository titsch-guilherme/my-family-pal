import {
  DeleteUserPoolClientCommand,
  DescribeUserPoolClientCommand,
  ListUserPoolClientsCommand,
  ResourceNotFoundException,
  type CognitoIdentityProviderClient,
} from '@aws-sdk/client-cognito-identity-provider';
import type { ClientRegistry } from '../../../ports/client-registry.ts';

const PAGE = 60;

export class CognitoClientRegistry implements ClientRegistry {
  readonly #cognito: Pick<CognitoIdentityProviderClient, 'send'>;
  readonly #userPoolId: string;

  constructor(cognito: Pick<CognitoIdentityProviderClient, 'send'>, userPoolId: string) {
    this.#cognito = cognito;
    this.#userPoolId = userPoolId;
  }

  async *registered(): AsyncIterable<string> {
    let next: string | undefined;
    do {
      // A page with the filter may be empty and still have a next one.
      const page = await this.#cognito.send(new ListUserPoolClientsCommand({ UserPoolId: this.#userPoolId, ClientType: 'DCR', MaxResults: PAGE, NextToken: next }));
      for (const { ClientId } of page.UserPoolClients ?? []) if (ClientId) yield ClientId;
      next = page.NextToken;
    } while (next);
  }

  async registeredAt(clientId: string): Promise<Date | undefined> {
    try {
      const { UserPoolClient } = await this.#cognito.send(new DescribeUserPoolClientCommand({ UserPoolId: this.#userPoolId, ClientId: clientId }));
      // The list does not say the type, and IAM cannot limit the removal to one: an app client of ours never passes here.
      return UserPoolClient?.ClientType === 'DCR' ? UserPoolClient.CreationDate : undefined;
    } catch (error) {
      if (error instanceof ResourceNotFoundException) return undefined;
      throw error;
    }
  }

  async remove(clientId: string): Promise<void> {
    await this.#cognito.send(new DeleteUserPoolClientCommand({ UserPoolId: this.#userPoolId, ClientId: clientId }));
  }
}
