import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember, assertAdult as assertAdultMember, assertFamilyExists, assertMemberAccess, familyMember } from '../domain/access.ts';
import { TEAM_AUTHOR } from '../domain/team.ts';
import type { DirectoryMember, FamilyDirectory, MemberDirectory } from '../ports/directory.ts';
import type { DomainEvent } from '../domain/events.ts';
import { versionsOf } from '../domain/versions.ts';
import { ConcurrentUpdateError, type Clock, type Delete, type IdGenerator, type Put, type WriteStore } from '../ports/write-store.ts';

/** What every command receives from the HTTP adapter. */
export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
  /** Client's IANA time zone (DEC-333): "today" for the diary and the menu. */
  readonly timeZone?: string;
}

export interface RunDeps {
  readonly store: WriteStore;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  /** The service's own projection of the family (DEC-070 item 5): the authority on who is a member and of which kind. */
  readonly directory: MemberDirectory;
  /**
   * Set only by the operators' mirrors (`admin-mirror.ts`): the same use cases, for an operator the management API already
   * let in instead of for a member of the family (ADR-0061 item 2).
   */
  readonly actsAs?: 'team';
}

/** What a use case decides from fresh state: records to write or delete, events and the result. */
export interface Plan {
  readonly puts?: ReadonlyArray<Put>;
  readonly deletes?: ReadonlyArray<Delete>;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly aggregateId: string;
  readonly result?: unknown;
  /**
   * Work that did not fit in the command's transaction (DynamoDB: 100 items), committed right after it in follow-up
   * commits of their own (DEC-338). It reads fresh state, so running it again does no harm.
   */
  readonly followUp?: (commit: (plan: FollowUpPlan) => Promise<void>) => Promise<void>;
}

/** A follow-up commit: state and events, no idempotency record (the command's own commit has it). */
export interface FollowUpPlan {
  readonly puts: ReadonlyArray<Put>;
  readonly events: ReadonlyArray<DomainEvent>;
}

const MAX_ATTEMPTS = 3;

const assertPerson = (actor: Actor) => {
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
};

/**
 * Adult of the family (RN-ALI-ALIMENTO-002 and the module's permission table), decided on the service's projection of
 * the family: a removed member or one who became a dependent loses access at once, not when the token expires. The
 * assistant acts with the user's capabilities. In a mirror of the operators, the team stands for the adult.
 */
export async function adultMember(deps: RunDeps, actor: Actor, familyId: string): Promise<Pick<DirectoryMember, 'memberId'>> {
  if (deps.actsAs === 'team') {
    assertFamilyExists(await deps.directory.get(familyId));
    return { memberId: TEAM_AUTHOR };
  }
  assertPerson(actor);
  const member = actingMember(await deps.directory.get(familyId), actor.userId);
  assertAdultMember(member);
  return member;
}

/** Any active member of the family, dependents included: what each one keeps for himself (RN-ALI-CARDAPIO-015) and the shopping list (RN-ALI-COMPRAS-013). */
export async function selfMember(deps: RunDeps, actor: Actor, familyId: string): Promise<DirectoryMember> {
  assertPerson(actor);
  return actingMember(await deps.directory.get(familyId), actor.userId);
}

/** Acting member and target member for a member's own data (diary, targets, restrictions, favorites). The team acts on any active member. */
export async function memberAccess(
  deps: RunDeps,
  actor: Actor,
  familyId: string,
  targetMemberId: string,
): Promise<{ readonly actor: Pick<DirectoryMember, 'memberId'>; readonly target: DirectoryMember; readonly directory: FamilyDirectory }> {
  const directory = await deps.directory.get(familyId);
  if (deps.actsAs === 'team') {
    assertFamilyExists(directory);
    return { actor: { memberId: TEAM_AUTHOR }, target: familyMember(directory, targetMemberId), directory };
  }
  assertPerson(actor);
  const acting = actingMember(directory, actor.userId);
  return { actor: acting, target: assertMemberAccess(directory as FamilyDirectory, acting, targetMemberId), directory: directory as FamilyDirectory };
}

/**
 * Runs one command: `decide` reads fresh state and returns the plan; the store commits state + outbox +
 * idempotency in one transaction. A concurrent change of the same record is retried on fresh state.
 */
export async function run(deps: RunDeps, envelope: CommandEnvelope, decide: () => Promise<Plan>): Promise<CommandOutput> {
  for (let attempt = 1; ; attempt += 1) {
    const plan = await decide();
    const versions = versionsOf(plan);
    const output: CommandOutput = {
      aggregateId: plan.aggregateId,
      ...(plan.result === undefined ? {} : { result: plan.result }),
      // ADR-0078 (DEC-900): what the client waits for on its next read; repeated as is by the idempotent replay. The
      // follow-up commits come after the answer is recorded, so their documents are not in it (DEC-317).
      ...(versions.length > 0 ? { versions } : {}),
    };
    try {
      await deps.store.commit({
        puts: plan.puts ?? [],
        deletes: plan.deletes ?? [],
        events: plan.events,
        meta: {
          correlationId: envelope.correlationId,
          traceparent: envelope.traceparent,
          causationId: envelope.idempotency.key,
          actorType: envelope.actor.type,
          actorId: envelope.actor.userId,
          origin: envelope.actor.origin,
        },
        idempotency: envelope.idempotency.recordFor(output),
      });
      if (plan.followUp) {
        const meta = { correlationId: envelope.correlationId, traceparent: envelope.traceparent, causationId: envelope.idempotency.key, actorType: envelope.actor.type, actorId: envelope.actor.userId, origin: envelope.actor.origin };
        await plan.followUp((next) => deps.store.commit({ puts: next.puts, deletes: [], events: next.events, meta }));
      }
      return output;
    } catch (error) {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
      if (attempt >= MAX_ATTEMPTS) throw new ConflictError('Another change happened at the same time; try again.', 'concurrent-update');
    }
  }
}
