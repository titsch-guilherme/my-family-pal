import { InvokeCommand } from '@aws-sdk/client-lambda';
import type { Access, MemberAccess } from '../../../ports/member-access.ts';
import type { Connection } from '../../../ports/member-authenticator.ts';

/** What the adapter needs from `LambdaClient`. */
export interface LambdaClientLike {
  send(command: InvokeCommand): Promise<{ readonly FunctionError?: string | undefined; readonly Payload?: Uint8Array | undefined }>;
}

/** Of a function that did not answer as it should. Its payload may name people, so it does not go in the message. */
const noAnswer = (why: string): Error => new Error(`The family service did not say whether the person has the access: ${why}.`);

const STATES: ReadonlyArray<Access['state']> = ['granted', 'not_granted', 'consent_required', 'ended'];

const isAccess = (answer: unknown): answer is Access => {
  const { state, familyId } = (answer ?? {}) as { readonly state?: Access['state']; readonly familyId?: unknown };
  return state !== undefined && STATES.includes(state) && (state !== 'granted' || (typeof familyId === 'string' && familyId !== ''));
};

/**
 * Asks the family service, that reads what is stored now, and also keeps the client in the list of the person and when it was
 * used. It is a function with no route, that only this server may invoke. Without a clear answer, nobody gets in.
 */
export class IdentityMemberAccess implements MemberAccess {
  readonly #client: LambdaClientLike;
  readonly #functionName: string;

  constructor(client: LambdaClientLike, functionName: string) {
    this.#client = client;
    this.#functionName = functionName;
  }

  async check({ personId, connectionId, clientName, signedInAt }: Connection): Promise<Access> {
    const question = { userId: personId, connectionId, clientName, signedInAt: Math.floor(signedInAt.getTime() / 1_000) };
    const { FunctionError, Payload } = await this.#client.send(new InvokeCommand({ FunctionName: this.#functionName, Payload: Buffer.from(JSON.stringify(question)) }));
    if (FunctionError) throw noAnswer(FunctionError);
    const answer: unknown = Payload ? JSON.parse(Buffer.from(Payload).toString('utf8')) : undefined;
    if (!isAccess(answer)) throw noAnswer('unknown answer');
    return answer;
  }
}
