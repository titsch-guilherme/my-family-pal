// Sends a reminder at its time (ADR-0089, items 5 to 7). Whether it still holds, who gets it and what it says are read
// now, not when it was asked for: a chore done a minute ago does not call anybody.
import type { FieldCipher } from '@mfp/service-kit/crypto';
import { accountsOf, isTooLate, type Device, type Notification, type Reminder } from '../domain/reminder.ts';
import type { AccountStore } from '../ports/account-store.ts';
import type { Clock } from '../ports/clock.ts';
import type { Delivery, DeliveryQueue, PushAnswer, PushOutcome, PushSender } from '../ports/delivery.ts';
import type { ReminderStore } from '../ports/reminder-store.ts';

export interface DeliveryDeps {
  readonly accounts: Pick<AccountStore, 'account' | 'dropRefused'>;
  readonly reminders: Pick<ReminderStore, 'members' | 'isBlocked' | 'reminder' | 'claim' | 'release'>;
  /** Only this service reads what the planner encrypted (RNF-PRIV-019). */
  readonly cipher: Pick<FieldCipher, 'decrypt'>;
  /** Without one, as in an environment that still has no Firebase, nothing goes out. */
  readonly push: PushSender | undefined;
  readonly queue: DeliveryQueue;
  readonly clock: Clock;
  /** Result of each device and seconds since the time of the reminder (RNF-DISP-010). */
  readonly measure: (answer: PushAnswer, seconds: number) => void;
}

export type DeliveryOutcome = 'sent' | 'nobody' | 'early' | 'stale' | 'late' | 'retrying' | 'no-push';

/** Seconds until each new try; after the last one the queue takes over, and then its dead-letter queue. */
const RETRIES = [5, 20, 60, 120];
/** What Google asks for when it is busy. */
const BUSY = 60;
/** Longest wait of a message in the queue. */
const MAX_DELAY = 900;

/** What the title is bound to: the same the planner says when it encrypts it. */
const contextOf = ({ familyId, reminderId }: Reminder) => ({ family_id: familyId, reminder_id: reminderId });

export class DeliveryError extends Error {
  override readonly name = 'DeliveryError';
}

export const createDelivery = ({ accounts, reminders, cipher, push, queue, clock, measure }: DeliveryDeps) => {
  const recipientsOf = async (reminder: Reminder) => {
    const [members, familyBlocked] = await Promise.all([reminders.members(reminder.familyId), reminders.isBlocked(reminder.familyId)]);
    if (familyBlocked) return [];
    const users = accountsOf(members, reminder.recipientMemberIds);
    const found = await Promise.all(users.map(async (userId) => ({ userId, ...(await accounts.account(userId)) })));
    return found
      .filter(({ blocked, choices }) => !blocked && (reminder.category === 'chore' ? choices.chores : choices.events))
      .flatMap(({ userId, choices, devices }) => devices.map((device) => ({ userId, device, hidden: choices.hideDetails })));
  };

  return async (delivery: Delivery): Promise<DeliveryOutcome> => {
    const { familyId, reminderId, fireAt, attempt } = delivery;
    const wait = Math.ceil((Date.parse(fireAt) - clock.now().getTime()) / 1000);
    if (wait > 0) {
      await queue.send(delivery, Math.min(wait, MAX_DELAY));
      return 'early';
    }
    const reminder = await reminders.reminder(familyId, reminderId);
    if (!reminder || reminder.cancelled || reminder.fireAt !== fireAt) return 'stale';
    if (isTooLate(fireAt, clock.now())) return 'late';
    const recipients = await recipientsOf(reminder);
    if (recipients.length === 0) return 'nobody';
    if (!push) return 'no-push';

    const title = recipients.some((r) => !r.hidden) ? await cipher.decrypt(Buffer.from(reminder.encryptedTitle, 'base64').toString('utf8'), contextOf(reminder)) : '';
    const sendTo = async ({ userId, device, hidden }: { userId: string; device: Device; hidden: boolean }): Promise<PushOutcome | 'taken'> => {
      if (!(await reminders.claim(reminder, device.deviceId))) return 'taken';
      const { category, target, itemAt } = reminder;
      const notification: Notification = { familyId, reminderId, fireAt, category, target, details: hidden ? null : { title, itemAt } };
      const answer = await push.send(device, notification).catch((error: unknown): PushAnswer => ({ outcome: 'failed', code: error instanceof Error ? error.name : 'unknown' }));
      const { outcome } = answer;
      measure(answer, (clock.now().getTime() - Date.parse(fireAt)) / 1000);
      if (outcome === 'refused') await accounts.dropRefused(userId, device);
      if (outcome === 'busy' || outcome === 'failed') await reminders.release(reminder, device.deviceId);
      return outcome;
    };
    const outcomes = await Promise.all(recipients.map(sendTo));
    if (!outcomes.some((o) => o === 'busy' || o === 'failed')) return 'sent';
    const delay = RETRIES[attempt];
    if (delay === undefined) throw new DeliveryError('Some devices could not be reached.');
    await queue.send({ ...delivery, attempt: attempt + 1 }, outcomes.includes('busy') ? Math.max(BUSY, delay) : delay);
    return 'retrying';
  };
};

export type Deliver = ReturnType<typeof createDelivery>;
