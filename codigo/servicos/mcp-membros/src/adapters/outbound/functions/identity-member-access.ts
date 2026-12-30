import type { Access, MemberAccess } from '../../../ports/member-access.ts';
import type { Connection } from '../../../ports/member-authenticator.ts';
import { askFunction, type LambdaClientLike } from './ask-function.ts';

const STATES: ReadonlyArray<Access['state']> = ['granted', 'not_granted', 'consent_required', 'approval_required', 'ended'];

const isAccess = (answer: unknown): answer is Access => {
  const { state, familyId } = (answer ?? {}) as { readonly state?: Access['state']; readonly familyId?: unknown };
  return state !== undefined && STATES.includes(state) && (state !== 'granted' || (typeof familyId === 'string' && familyId !== ''));
};

/** The login, as the family service takes it. */
export const signInOf = ({ personId, connectionId, clientId, clientName, clientSite, signedInAt, testAccountsOnly }: Connection) => ({
  userId: personId,
  connectionId,
  clientId,
  clientName,
  ...(clientSite ? { site: clientSite } : {}),
  signedInAt: Math.floor(signedInAt.getTime() / 1_000),
  ...(testAccountsOnly ? { testAccountsOnly } : {}),
});

/**
 * The family service reads what is stored now, and also keeps the client in the list of the person and when it was used.
 * Without a clear answer, nobody gets in.
 */
export class IdentityMemberAccess implements MemberAccess {
  readonly #client: LambdaClientLike;
  readonly #functionName: string;

  constructor(client: LambdaClientLike, functionName: string) {
    this.#client = client;
    this.#functionName = functionName;
  }

  async check(connection: Connection): Promise<Access> {
    const answer = await askFunction(this.#client, this.#functionName, signInOf(connection));
    if (!isAccess(answer)) throw new Error('The family service did not answer whether the person has the access.');
    return answer;
  }
}
