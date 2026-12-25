import type { AdminCommandOutput, TwoStepCommand } from '@mfp/admin-kit/core';
import { NotFoundError } from '@mfp/service-kit/errors';
import type { Family, Member } from '../domain/model.ts';
import { REVEAL_LASTS_MS, SENSITIVE_DATA } from '../domain/reveal.ts';
import type { Clock, IdentityRepository, IdGenerator } from '../ports/identity-repository.ts';
import type { RevealStore } from '../ports/reveal-store.ts';

export interface RevealBody {
  readonly familyId: string;
  readonly memberId: string;
}

export interface RevealResult {
  readonly revealedUntil: string;
}

export interface RevealDeps {
  readonly families: Pick<IdentityRepository, 'getFamily'>;
  readonly reveals: RevealStore;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** CMD-AdminRevealSensitiveData. The services that keep the data learn of the reveal by its event (ADR-0061, item 4). */
export const createRevealSensitiveData = ({ families, reveals, clock, ids }: RevealDeps): TwoStepCommand<RevealBody, RevealResult> => {
  const find = async ({ familyId, memberId }: RevealBody): Promise<{ readonly family: Family; readonly member: Member }> => {
    const family = await families.getFamily(familyId);
    if (!family) throw new NotFoundError('Family not found.', 'family-not-found');
    const member = family.members.find((m) => m.memberId === memberId);
    if (!member) throw new NotFoundError('Member not found.', 'member-not-found');
    return { family, member };
  };
  return {
    async preview(body) {
      const { family, member } = await find(body);
      return {
        effect: `Os dados sensíveis de ${member.displayName} (${family.name}) ficam visíveis por 30 minutos, só para você.`,
        target: { type: 'member', id: member.memberId, label: member.displayName },
      };
    },
    async execute(body, { operator }, { ctx, idempotency }): Promise<AdminCommandOutput<RevealResult>> {
      const { family, member } = await find(body);
      const now = clock.now();
      const reveal = {
        familyId: family.familyId,
        memberId: member.memberId,
        operatorId: operator.operatorId,
        revealedUntil: new Date(now.getTime() + REVEAL_LASTS_MS).toISOString(),
      };
      const output = { result: { revealedUntil: reveal.revealedUntil } };
      await reveals.save({
        reveal,
        event: {
          type: 'SensitiveDataRevealed',
          major: 1,
          eventId: ids.next(),
          subject: `family/${family.familyId}`,
          aggregateId: family.familyId,
          familyId: family.familyId,
          occurredAt: now.toISOString(),
          data: reveal,
        },
        meta: { correlationId: ctx.correlationId, traceparent: ctx.traceparent, causationId: idempotency.key, actorType: 'admin' },
        idempotency: idempotency.recordFor(output),
      });
      return {
        ...output,
        target: { type: 'member', id: member.memberId, ...(member.kind === 'adult' ? { label: member.displayName } : {}) },
        changes: [{ field: 'revealedData', after: SENSITIVE_DATA }, ...(member.kind === 'dependent' ? [{ field: 'dependentData', after: true }] : [])],
      };
    },
  };
};
