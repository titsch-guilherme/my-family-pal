import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { assertFamilyMember } from '@mfp/service-kit/authz';
import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import type { DomainEvent } from '../domain/events.ts';
import { ConcurrentUpdateError, type Clock, type Delete, type IdGenerator, type Put, type WriteStore } from '../ports/write-store.ts';

/** What every command receives from the HTTP adapter. */
export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
}

export interface RunDeps {
  readonly store: WriteStore;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** What a use case decides from fresh state: records to write or delete, events and the result. */
export interface Plan {
  readonly puts?: ReadonlyArray<Put>;
  readonly deletes?: ReadonlyArray<Delete>;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly aggregateId: string;
  readonly result?: unknown;
}

const MAX_ATTEMPTS = 3;

/**
 * Adult of the family (RN-ALI-ALIMENTO-002 and the module's permission table): the claims say the family and
 * the role; a dependent never changes the shared catalogs. The assistant acts with the user's capabilities.
 */
export function assertAdult(actor: Actor, familyId: string): void {
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
  if (assertFamilyMember(actor, familyId) === 'dependent') {
    throw new ForbiddenError('Only an adult of the family can do this.', 'adult-required');
  }
}

/**
 * Runs one command: `decide` reads fresh state and returns the plan; the store commits state + outbox +
 * idempotency in one transaction. A concurrent change of the same record is retried on fresh state.
 */
export async function run(deps: RunDeps, envelope: CommandEnvelope, decide: () => Promise<Plan>): Promise<CommandOutput> {
  for (let attempt = 1; ; attempt += 1) {
    const plan = await decide();
    const output: CommandOutput = {
      aggregateId: plan.aggregateId,
      ...(plan.result === undefined ? {} : { result: plan.result }),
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
        },
        idempotency: envelope.idempotency.recordFor(output),
      });
      return output;
    } catch (error) {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
      if (attempt >= MAX_ATTEMPTS) throw new ConflictError('Another change happened at the same time; try again.', 'concurrent-update');
    }
  }
}
