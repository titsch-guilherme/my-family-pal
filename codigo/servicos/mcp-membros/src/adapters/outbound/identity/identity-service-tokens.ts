import type { Connection } from '../../../ports/member-authenticator.ts';
import type { ServiceTokens } from '../../../ports/service-tokens.ts';
import { askIdentity, type LambdaClientLike } from './ask-identity.ts';
import { signInOf } from './identity-member-access.ts';

/** The issuer checks the access again before it signs: this server cannot sign, nor get a token for someone else's login. */
export class IdentityServiceTokens implements ServiceTokens {
  readonly #client: LambdaClientLike;
  readonly #functionName: string;

  constructor(client: LambdaClientLike, functionName: string) {
    this.#client = client;
    this.#functionName = functionName;
  }

  async issue(connection: Connection, { writes }: { readonly writes?: string }): Promise<string> {
    const answer = (await askIdentity(this.#client, this.#functionName, { ...signInOf(connection), ...(writes ? { writes } : {}) })) as { readonly token?: unknown } | null | undefined;
    if (typeof answer?.token !== 'string' || answer.token === '') throw new Error('The family service did not answer with a token.');
    return answer.token;
  }
}
