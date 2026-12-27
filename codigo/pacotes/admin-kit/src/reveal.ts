import { ForbiddenError } from '@mfp/service-kit/errors';
import type { TwoStepCommand } from './command.ts';
import type { Clock } from './ports.ts';
import type { Session } from './session.ts';

/**
 * The operators' reveals of sensitive data (RN-BKO-VISAO-005), which the projector of each service keeps from the identity
 * events (ADR-0061 item 4).
 */
export interface Reveals {
  /** Until when this operator may see and change the data of this member; undefined when it was never revealed. */
  until(familyId: string, memberId: string, operatorId: string): Promise<Date | undefined>;
}

export interface RevealDeps {
  readonly reveals: Reveals;
  readonly clock: Clock;
}

type MemberOf<TBody> = (body: TBody) => string | undefined | Promise<string | undefined>;

/**
 * A command on sensitive data (`requiresActiveReveal`): both steps answer 403 `sensitive_not_revealed` unless the operator
 * revealed the data of that member and the time is not over. Without a member (`memberOf` found no such record) the command
 * answers its own 404.
 */
export const whileRevealed = <TBody extends { readonly familyId: string }>({ reveals, clock }: RevealDeps, memberOf: MemberOf<TBody>, command: TwoStepCommand<TBody>): TwoStepCommand<TBody> => {
  const assertRevealed = async (body: TBody, { operator }: Session): Promise<string | undefined> => {
    const memberId = await memberOf(body);
    if (memberId === undefined) return undefined;
    const until = await reveals.until(body.familyId, memberId, operator.operatorId);
    if (!until || until <= clock.now()) throw new ForbiddenError('Revele antes os dados sensíveis deste membro.', 'sensitive_not_revealed');
    return memberId;
  };
  return {
    async preview(body, session, caller) {
      const memberId = await assertRevealed(body, session);
      const effect = await command.preview(body, session, caller);
      return memberId === undefined ? effect : { ...effect, target: { type: 'member', id: memberId } };
    },
    async execute(body, session, call) {
      await assertRevealed(body, session);
      return command.execute(body, session, call);
    },
  };
};
