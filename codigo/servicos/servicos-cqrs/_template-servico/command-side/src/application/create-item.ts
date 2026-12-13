import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { assertFamilyMember } from '@mfp/service-kit/authz';
import { newItem } from '../domain/item.ts';
import type { Clock, IdGenerator, ItemRepository } from '../ports/item-repository.ts';

export interface CreateItemCommand {
  readonly actor: Actor;
  readonly familyId: string;
  readonly name: string;
  readonly quantity?: number | undefined;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
}

export interface CreateItemResult {
  readonly version: number;
  readonly eventIds: ReadonlyArray<string>;
}

export interface CreateItemDeps {
  readonly items: ItemRepository;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** Use case of the `CreateItem` command: authorizes, applies the domain rule and persists atomically. */
export const createItemHandler =
  (deps: CreateItemDeps) =>
  async (cmd: CreateItemCommand): Promise<CommandOutput<CreateItemResult>> => {
    // Authorization in the handler (never only at the edge): membership in the body's family.
    assertFamilyMember(cmd.actor, cmd.familyId);

    const { item, events } = newItem({
      itemId: deps.ids.next(),
      eventId: deps.ids.next(),
      familyId: cmd.familyId,
      name: cmd.name,
      quantity: cmd.quantity,
      createdBy: cmd.actor.userId,
      now: deps.clock.now(),
    });

    const output: CommandOutput<CreateItemResult> = {
      aggregateId: item.itemId,
      result: { version: item.version, eventIds: events.map((e) => e.eventId) },
    };

    await deps.items.create({
      item,
      events,
      meta: {
        correlationId: cmd.correlationId,
        traceparent: cmd.traceparent,
        causationId: cmd.idempotency.key,
        actorType: cmd.actor.type,
      },
      idempotency: cmd.idempotency.recordFor(output),
    });
    return output;
  };

export type CreateItemHandler = ReturnType<typeof createItemHandler>;
