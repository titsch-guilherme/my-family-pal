import { CognitoIdentityProviderClient, DescribeUserPoolClientCommand, InvalidParameterException, ResourceNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import { DomainError } from '@mfp/service-kit/errors';
import { aiClientOf, type AiClient } from '../../../domain/ai-client.ts';
import type { AiClients } from '../../../ports/ai-clients.ts';

export const createCognitoClient = (): CognitoIdentityProviderClient => new CognitoIdentityProviderClient({});

const KEPT_MS = 10 * 60 * 1_000;
const MAX_KEPT = 500;

/** Reads what a client registered with. It cannot change it, so the answer is kept for a while. */
export class CognitoAiClients implements AiClients {
  readonly #cognito: Pick<CognitoIdentityProviderClient, 'send'>;
  readonly #userPoolId: string;
  readonly #now: () => number;
  readonly #kept = new Map<string, { readonly until: number; readonly client: AiClient }>();

  constructor(cognito: Pick<CognitoIdentityProviderClient, 'send'>, userPoolId: string, now: () => number = Date.now) {
    this.#cognito = cognito;
    this.#userPoolId = userPoolId;
    this.#now = now;
  }

  async find(clientId: string): Promise<AiClient | undefined> {
    const kept = this.#kept.get(clientId);
    if (kept && kept.until > this.#now()) return kept.client;
    this.#kept.delete(clientId);
    const client = await this.#read(clientId);
    if (client) {
      if (this.#kept.size >= MAX_KEPT) this.#kept.clear();
      this.#kept.set(clientId, { until: this.#now() + KEPT_MS, client });
    }
    return client;
  }

  async #read(clientId: string): Promise<AiClient | undefined> {
    try {
      const { UserPoolClient } = await this.#cognito.send(new DescribeUserPoolClientCommand({ UserPoolId: this.#userPoolId, ClientId: clientId }));
      return aiClientOf(UserPoolClient?.ClientName, UserPoolClient?.CallbackURLs ?? []);
    } catch (error) {
      // The second one is for an id that no client here can have, such as the address that named a client before ADR-0093.
      if (error instanceof ResourceNotFoundException || error instanceof InvalidParameterException) return undefined;
      // Not a 401, which would make the person sign in again for nothing.
      throw new DomainError('auth-unavailable', 'Could not validate the session now.', 503);
    }
  }
}
