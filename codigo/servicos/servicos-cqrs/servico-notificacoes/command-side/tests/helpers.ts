import type { CloudEvent } from '@mfp/contracts';
import { createLocalFieldCipher, InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { MemoryTable } from '@mfp/servico-notificacoes-shared/memory';
import { DynamoAccountStore } from '../src/adapters/outbound/dynamodb/dynamo-account-store.ts';
import { DynamoReminderStore } from '../src/adapters/outbound/dynamodb/dynamo-reminder-store.ts';
import { createDelivery } from '../src/application/delivery.ts';
import { createIntake } from '../src/application/intake.ts';
import type { Device, Notification } from '../src/domain/reminder.ts';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';
import type { Delivery, PushAnswer, PushOutcome } from '../src/ports/delivery.ts';

export { InMemoryIdempotencyStore };
export const FAMILY = 'FAMILY-1';
export const testConfig = loadConfig({ SERVICE_ENV: 'test', LOG_LEVEL: 'silent' });
export const cipher = createLocalFieldCipher(Buffer.alloc(32, 7).toString('base64'));

/** Guilherme and Jessica are adults with an account; Maya has none. */
const MEMBERS = { guilherme: 'U-guilherme', jessica: 'U-jessica', maya: null } as const;
export type Person = keyof typeof MEMBERS;

export const setup = async () => {
  const table = new MemoryTable();
  let now = new Date('2026-12-24T12:00:00.000Z');
  const clock = { now: () => now };
  let n = 0;
  const next = () => `01${String((n += 1)).padStart(24, '0')}`;
  const app = buildApp(createLocalContainer(testConfig, { client: table, clock, ids: { next } }));
  const accounts = new DynamoAccountStore(table, 'memory');
  const reminders = new DynamoReminderStore(table, 'memory');

  /** Schedules and queue: they keep what they were asked for, and `at` runs what is due. */
  const waiting = new Map<string, Delivery>();
  const queued: Array<{ delivery: Delivery; dueAt: number }> = [];
  const keyOf = (d: Delivery) => `${d.reminderId}@${d.fireAt}`;
  const schedules = {
    schedule: async (d: Delivery) => void waiting.set(keyOf(d), d),
    unschedule: async (d: Delivery) => void waiting.delete(keyOf(d)),
  };
  const sent: Array<{ device: Device; notification: Notification }> = [];
  const measured: Array<{ outcome: PushOutcome; seconds: number }> = [];
  /** What FCM answers to each token; `accepted` when nothing is said. */
  const answers = new Map<string, PushOutcome[]>();
  const push = {
    send: async (device: Device, notification: Notification): Promise<PushAnswer> => {
      const outcome = answers.get(device.pushToken)?.shift() ?? 'accepted';
      if (outcome === 'accepted') sent.push({ device, notification });
      return { outcome };
    },
  };
  const intake = createIntake({ accounts, reminders, schedules, clock });
  const queue = { send: async (delivery: Delivery, delay: number) => void queued.push({ delivery, dueAt: now.getTime() + delay * 1000 }) };
  const deliver = createDelivery({ accounts, reminders, cipher, push, queue, clock, measure: ({ outcome }, seconds) => void measured.push({ outcome, seconds }) });

  const tell = (type: string, data: object, more: Partial<CloudEvent> = {}) =>
    intake({ specversion: '1.0', id: next(), source: 'test', type: `mfp.${type}.v1`, time: now.toISOString(), familyid: FAMILY, data, ...more } as CloudEvent);
  for (const [memberId, userId] of Object.entries(MEMBERS)) await tell('family.MemberJoined', { memberId, kind: userId ? 'adult' : 'dependent', ...(userId ? { userId } : {}) });

  const run = async (name: string, who: Person | string, body: object = {}, key = next()) =>
    app.inject({
      method: 'POST',
      url: `/api/notifications/v1/commands/${name}`,
      headers: { 'idempotency-key': key, 'x-dev-actor': JSON.stringify({ userId: (MEMBERS as Record<string, string | null>)[who] ?? who, type: 'user', memberships: { [FAMILY]: 'member' } }) },
      payload: { familyId: FAMILY, ...body },
    });

  return {
    now: clock.now, app, table, accounts, reminders, schedules, waiting, queued, sent, measured, answers, tell, run, deliver, intake,
    /** `RegisterDevice` of a phone; its token is the name of the device. */
    device: (who: Person, deviceId: string, more: object = {}) => run('RegisterDevice', who, { deviceId, platform: 'android', pushToken: `token-${deviceId}`, locale: 'pt-BR', ...more }),
    /** `ReminderScheduled`, as the planner publishes it. */
    remind: async (reminderId: string, fireAt: string, recipientMemberIds: Person[], { title = 'Levar o lixo', category = 'chore', itemAt = fireAt as string | null, ...more }: Record<string, unknown> & { title?: string } = {}) =>
      tell('planner.ReminderScheduled', {
        reminderId, fireAt, itemAt, recipientMemberIds, category,
        target: category === 'chore' ? { kind: 'task', seriesId: 'S1', occurrenceKey: reminderId } : { kind: 'event', eventId: 'E1', occurrenceDate: null },
        encryptedTitle: Buffer.from(await cipher.encrypt(title, { family_id: FAMILY, reminder_id: reminderId })).toString('base64'),
      }, more as Partial<CloudEvent>),
    cancel: (reminderId: string, more: Partial<CloudEvent> = {}) => tell('planner.ReminderCancelled', { reminderId }, more),
    set: (iso: string) => void (now = new Date(iso)),
    /** The time comes: what was scheduled or queued until then goes out, in order. */
    at: async (iso: string) => {
      const outcomes: string[] = [];
      for (;;) {
        const due = [
          ...[...waiting].map(([key, delivery]) => ({ at: Date.parse(delivery.fireAt), delivery, take: () => waiting.delete(key) })),
          ...queued.map((q) => ({ at: q.dueAt, delivery: q.delivery, take: () => queued.splice(queued.indexOf(q), 1) })),
        ].sort((a, b) => a.at - b.at)[0];
        if (!due || due.at > Date.parse(iso)) break;
        now = new Date(Math.max(due.at, now.getTime()));
        due.take();
        outcomes.push(await deliver(due.delivery));
      }
      now = new Date(iso);
      return outcomes;
    },
    got: () => sent.map(({ device }) => device.deviceId).sort(),
  };
};
