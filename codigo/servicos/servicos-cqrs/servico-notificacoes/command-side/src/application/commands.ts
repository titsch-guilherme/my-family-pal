import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ForbiddenError } from '@mfp/service-kit/errors';
import { MAX_DEVICES, type ReminderChoices } from '@mfp/servico-notificacoes-shared';
import type { Device } from '../domain/reminder.ts';
import { ConcurrentUpdateError, type AccountStore } from '../ports/account-store.ts';
import type { Clock, IdGenerator } from '../ports/clock.ts';
import type { ReminderStore } from '../ports/reminder-store.ts';

export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
}

export interface CommandDeps {
  readonly accounts: AccountStore;
  readonly reminders: Pick<ReminderStore, 'members' | 'isBlocked'>;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

type RegisterDevice = Pick<Device, 'deviceId' | 'platform' | 'pushToken' | 'locale'> & { readonly familyId: string };
type UpdateReminderPreferences = Partial<ReminderChoices> & { readonly familyId: string };

const MAX_ATTEMPTS = 3;

/** Everything here is of the caller alone: nobody touches the choices or the devices of another person. */
export const createCommandHandlers = ({ accounts, reminders, clock, ids }: CommandDeps) => {
  /** By the members this service knows, and not only by the claims, which may be older than somebody leaving. */
  const assertMember = async ({ userId }: Actor, familyId: string): Promise<void> => {
    const [members, account, familyBlocked] = await Promise.all([reminders.members(familyId), accounts.account(userId), reminders.isBlocked(familyId)]);
    if (!members.some((m) => m.active && m.userId === userId)) throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
    if (account.blocked || familyBlocked) throw new ForbiddenError('The account is blocked.', 'account-blocked');
  };

  const retrying = async (run: () => Promise<CommandOutput>): Promise<CommandOutput> => {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await run();
      } catch (error) {
        if (!(error instanceof ConcurrentUpdateError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  return {
    registerDevice: async ({ actor, correlationId, traceparent, idempotency }: CommandEnvelope, body: RegisterDevice): Promise<CommandOutput> => {
      const { familyId, deviceId, platform, pushToken, locale } = body;
      await assertMember(actor, familyId);
      const output = { aggregateId: deviceId };
      return retrying(async () => {
        const [{ devices }, previousOwner] = await Promise.all([accounts.account(actor.userId), accounts.ownerOf(deviceId)]);
        const known = previousOwner === actor.userId ? devices.find((d) => d.deviceId === deviceId) : undefined;
        // The app registers whenever it opens: most of the time nothing changed.
        if (known && known.platform === platform && known.pushToken === pushToken && known.locale === locale) return output;
        const now = clock.now().toISOString();
        const others = devices.filter((d) => d.deviceId !== deviceId).sort((a, b) => (a.registeredAt < b.registeredAt ? -1 : 1));
        const eventId = ids.next();
        await accounts.register({
          userId: actor.userId,
          device: { deviceId, platform, pushToken, locale, registeredAt: now },
          previousOwner,
          leaving: others.slice(0, Math.max(0, others.length - MAX_DEVICES + 1)).map((d) => d.deviceId),
          event: known ? undefined : { type: 'DeviceRegistered', major: 1, eventId, occurredAt: now, familyId, aggregateId: deviceId, subject: `device/${deviceId}`, data: { deviceId, platform } },
          meta: { correlationId, traceparent, causationId: idempotency.key, actorType: actor.type },
          idempotency: idempotency.recordFor(output),
        });
        return output;
      });
    },

    /** On leaving the account: also for who is no longer in the family, or is blocked. */
    unregisterDevice: async ({ actor }: CommandEnvelope, { deviceId }: { readonly familyId: string; readonly deviceId: string }): Promise<CommandOutput> => {
      return retrying(async () => {
        await accounts.unregister(actor.userId, deviceId);
        return { aggregateId: deviceId };
      });
    },

    updateReminderPreferences: async ({ actor, idempotency }: CommandEnvelope, { familyId, ...changes }: UpdateReminderPreferences): Promise<CommandOutput> => {
      await assertMember(actor, familyId);
      return retrying(async () => {
        const { choices, version } = await accounts.account(actor.userId);
        await accounts.saveChoices({ userId: actor.userId, choices: { ...choices, ...changes }, version, idempotency: idempotency.recordFor({}) });
        return {};
      });
    },
  };
};

export type CommandHandlers = ReturnType<typeof createCommandHandlers>;
