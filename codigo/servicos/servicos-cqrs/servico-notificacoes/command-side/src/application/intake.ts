// What other services tell this one: who has an account in each family, and the reminders to send (ADR-0089, item 2).
// Every event may come twice, late or out of order.
import type { CloudEvent } from '@mfp/contracts';
import { expiryOf, isTooLate, type Category, type Member } from '../domain/reminder.ts';
import type { AccountStore } from '../ports/account-store.ts';
import type { Clock } from '../ports/clock.ts';
import type { Delivery, Schedules } from '../ports/delivery.ts';
import type { ReminderStore } from '../ports/reminder-store.ts';

export interface IntakeDeps {
  readonly accounts: Pick<AccountStore, 'erase' | 'endSessions' | 'setBlocked'>;
  readonly reminders: ReminderStore;
  readonly schedules: Schedules;
  readonly clock: Clock;
}

interface ScheduledData {
  readonly reminderId: string;
  readonly fireAt: string;
  readonly itemAt: string | null;
  readonly recipientMemberIds: ReadonlyArray<string>;
  readonly category: Category;
  readonly target: Readonly<Record<string, unknown>>;
  readonly encryptedTitle: string;
}

export type IntakeOutcome = 'scheduled' | 'cancelled' | 'member' | 'access' | 'signed-out' | 'erased' | 'older' | 'late' | 'ignored';

export const createIntake = ({ accounts, reminders, schedules, clock }: IntakeDeps) => {
  const deliveryOf = (familyId: string, reminderId: string, fireAt: string): Delivery => ({ familyId, reminderId, fireAt, attempt: 0 });

  /** Another event may have asked for the same time again while this one was being handled: then it goes back. */
  const undo = async (delivery: Delivery): Promise<void> => {
    await schedules.unschedule(delivery);
    const now = await reminders.reminder(delivery.familyId, delivery.reminderId);
    if (now && !now.cancelled && now.fireAt === delivery.fireAt) await schedules.schedule(delivery);
  };

  const scheduled = async ({ id, familyid: familyId }: CloudEvent, data: ScheduledData): Promise<IntakeOutcome> => {
    const now = clock.now();
    const { reminderId, itemAt, recipientMemberIds, category, target, encryptedTitle } = data;
    // One way to write the time: it is part of the key of what was already sent.
    const fireAt = new Date(data.fireAt).toISOString();
    const { saved, before } = await reminders.save({
      familyId, reminderId, lastEventId: id, cancelled: false, fireAt, itemAt, recipientMemberIds, category, target, encryptedTitle, expiresAt: expiryOf(fireAt, now),
    });
    if (!saved) return 'older';
    if (isTooLate(fireAt, now)) return 'late';
    await schedules.schedule(deliveryOf(familyId, reminderId, fireAt));
    if (before && !before.cancelled && before.fireAt !== fireAt) await undo(deliveryOf(familyId, reminderId, before.fireAt));
    return 'scheduled';
  };

  /** What is left says that it was cancelled, in case the request arrives after. */
  const cancelled = async ({ id, familyid: familyId }: CloudEvent, reminderId: string): Promise<IntakeOutcome> => {
    const now = clock.now();
    const known = await reminders.reminder(familyId, reminderId);
    const at = known?.fireAt ?? now.toISOString();
    const { saved, before } = await reminders.save({
      familyId, reminderId, lastEventId: id, cancelled: true, fireAt: at, itemAt: null, recipientMemberIds: [], category: known?.category ?? 'chore', target: {}, encryptedTitle: '', expiresAt: expiryOf(at, now),
    });
    if (!saved) return 'older';
    if (before) await undo(deliveryOf(familyId, reminderId, before.fireAt));
    return 'cancelled';
  };

  return async (event: CloudEvent): Promise<IntakeOutcome> => {
    const { type, familyid: familyId, id, time } = event;
    const data = (event.data ?? {}) as Readonly<Record<string, string>>;
    const at = new Date(time).toISOString();
    const order = `${at}#${id}`;
    const member = async (state: Pick<Member, 'userId' | 'active'>): Promise<IntakeOutcome> => {
      await reminders.saveMember(familyId, { memberId: data.memberId as string, ...state }, order);
      return 'member';
    };
    const name = type.replace(/^mfp\.|\.v\d+$/g, '');
    switch (name) {
      case 'planner.ReminderScheduled':
        return scheduled(event, event.data as ScheduledData);
      case 'planner.ReminderCancelled':
        return cancelled(event, data.reminderId as string);
      case 'family.MemberJoined':
        return member({ userId: data.userId ?? null, active: true });
      case 'family.AccountLinkedToMember':
      case 'family.DependentConvertedToAdult':
        return member({ userId: data.userId as string, active: true });
      case 'family.AccountUnlinkedFromMember':
        return member({ userId: null, active: true });
      case 'family.MemberLeft':
      case 'family.MemberRemoved':
        return member({ userId: null, active: false });
      case 'family.FamilyDeleted':
        for (const { memberId } of await reminders.members(familyId)) await reminders.saveMember(familyId, { memberId, userId: null, active: false }, order);
        return 'member';
      // Checked again when a reminder goes out (ADR-0089, item 5; RN-BKO-ACAO-003). Blocking also ends the sessions, and
      // no other event says so: once unblocked, a device gets reminders again only after somebody signs in on it.
      case 'family.UserBlocked':
      case 'family.UserUnblocked':
        await accounts.setBlocked(data.userId as string, name === 'family.UserBlocked', order);
        if (name === 'family.UserBlocked') await accounts.endSessions(data.userId as string, at);
        return 'access';
      case 'family.FamilyBlocked':
      case 'family.FamilyUnblocked':
        await reminders.setBlocked(familyId, name === 'family.FamilyBlocked', order);
        if (name === 'family.FamilyBlocked') for (const { userId } of await reminders.members(familyId)) if (userId) await accounts.endSessions(userId, at);
        return 'access';
      // Somebody who lost the phone: it must stop showing the titles (RF-BKO-ACAO-003, RN-TAR-LEMBRETE-002).
      case 'family.UserSessionsEnded':
        await accounts.endSessions(data.userId as string, at);
        return 'signed-out';
      case 'family.UserAccountDeleted':
        await accounts.erase(data.userId as string);
        return 'erased';
      default:
        return 'ignored';
    }
  };
};

export type Intake = ReturnType<typeof createIntake>;
