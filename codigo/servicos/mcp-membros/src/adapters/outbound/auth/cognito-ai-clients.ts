import { CognitoIdentityProviderClient, DescribeUserPoolClientCommand, InvalidParameterException, ResourceNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import { DomainError } from '@mfp/service-kit/errors';
import { aiClientOf, type AiClient } from '../../../domain/ai-client.ts';
import type { AiClients } from '../../../ports/ai-clients.ts';
import type { ClientUses } from '../../../ports/client-registry.ts';

export const createCognitoClient = (): CognitoIdentityProviderClient => new CognitoIdentityProviderClient({});

const KEPT_MS = 10 * 60 * 1_000;
const MAX_KEPT = 500;

/**
 * Reads what a client registered with. It cannot change it, so the answer is kept for a while. Each reading also says that
 * the client is in use, which keeps it in the pool: whoever asks already has a token of it.
 */
export class CognitoAiClients implements AiClients {
  readonly #cognito: Pick<CognitoIdentityProviderClient, 'send'>;
  readonly #userPoolId: string;
  readonly #uses: Pick<ClientUses, 'mark'>;
  readonly #now: () => number;
  readonly #kept = new Map<string, { readonly until: number; readonly client: AiClient }>();

  constructor(cognito: Pick<CognitoIdentityProviderClient, 'send'>, userPoolId: string, uses: Pick<ClientUses, 'mark'>, now: () => number = Date.now) {
    this.#cognito = cognito;
    this.#userPoolId = userPoolId;
    this.#uses = uses;
    this.#now = now;
  }

  async find(clientId: string): Promise<AiClient | undefined> {
    const kept = this.#kept.get(clientId);
    if (kept && kept.until > this.#now()) return kept.client;
    this.#kept.delete(clientId);
    const client = await this.#read(clientId);
    if (client) {
      await this.#markUse(clientId);
      if (this.#kept.size >= MAX_KEPT) this.#kept.clear();
      this.#kept.set(clientId, { until: this.#now() + KEPT_MS, client });
    }
    return client;
  }

  async #markUse(clientId: string): Promise<void> {
    try {
      await this.#uses.mark(clientId, new Date(this.#now()));
    } catch {
      throw new DomainError('auth-unavailable', 'Could not validate the session now.', 503);
    }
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
