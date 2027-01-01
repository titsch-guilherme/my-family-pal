import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createDeliveryConsumer, createIntakeConsumer, measureOf } from '../src/adapters/inbound/sqs/consumers.ts';
import { FcmPushSender, HIDDEN_TEXT, messageOf } from '../src/adapters/outbound/push/fcm-push-sender.ts';
import { EventBridgeSchedules } from '../src/adapters/outbound/scheduler/eventbridge-schedules.ts';
import { deliveryMessage, deliveryOf } from '../src/adapters/outbound/sqs/delivery-message.ts';
import { SqsDeliveryQueue } from '../src/adapters/outbound/sqs/sqs-delivery-queue.ts';
import type { Device, Notification } from '../src/domain/reminder.ts';
import { loadConfig } from '../src/main/config.ts';
import { composeDelivery, composeIntake, createContainer } from '../src/main/container.ts';
import { createWorker } from '@mfp/service-kit';

const delivery = { familyId: 'F1', reminderId: 'S1~2026-12-24~open~', fireAt: '2026-12-24T18:30:00.000Z', attempt: 0 };
const device: Device = { deviceId: 'phone-0001', platform: 'android', pushToken: 'T', locale: 'pt-BR', registeredAt: '' };
const notification: Notification = { familyId: 'F1', reminderId: 'r1', fireAt: delivery.fireAt, category: 'chore', target: { kind: 'task' }, details: { title: 'Levar o lixo', itemAt: delivery.fireAt } };

describe('EventBridge Scheduler', () => {
  const make = (now: string, error?: string) => {
    const calls: Array<{ name: string; input: Record<string, any> }> = [];
    const queued: number[] = [];
    const client = {
      send: async (command: { input: object }) => {
        calls.push({ name: command.constructor.name, input: command.input });
        if (error) throw Object.assign(new Error(error), { name: error });
      },
    };
    const schedules = new EventBridgeSchedules({ group: 'g', queueArn: 'arn:q', roleArn: 'arn:r' }, { send: async (_d, s) => void queued.push(s) }, { now: () => new Date(now) }, client as never);
    return { calls, queued, schedules };
  };

  it('calls two minutes before, once, and deletes itself; it carries only ids', async () => {
    const { calls, schedules } = make('2026-12-24T12:00:00Z');
    await schedules.schedule(delivery);
    const { Name, Target, ...input } = calls[0]?.input as Record<string, any>;
    expect(input).toEqual({ GroupName: 'g', ScheduleExpression: 'at(2026-12-24T18:28:00)', ScheduleExpressionTimezone: 'UTC', FlexibleTimeWindow: { Mode: 'OFF' }, ActionAfterCompletion: 'DELETE' });
    expect(Name).toMatch(/^[0-9a-zA-Z-_.]{1,64}$/);
    expect(Target).toMatchObject({ Arn: 'arn:q', RoleArn: 'arn:r' });
    expect(deliveryOf(JSON.parse(Target.Input))).toEqual(delivery);
  });

  it('gives what is about to happen straight to the queue', async () => {
    const { calls, queued, schedules } = make('2026-12-24T18:29:00Z');
    await schedules.schedule(delivery);
    await schedules.schedule({ ...delivery, fireAt: '2026-12-24T18:00:00.000Z' });
    expect([calls, queued]).toEqual([[], [60, 0]]);
  });

  it('asking again and undoing what is gone are fine; another error is not', async () => {
    await expect(make('2026-12-24T12:00:00Z', 'ConflictException').schedules.schedule(delivery)).resolves.toBeUndefined();
    await expect(make('2026-12-24T12:00:00Z', 'ResourceNotFoundException').schedules.unschedule(delivery)).resolves.toBeUndefined();
    await expect(make('2026-12-24T12:00:00Z', 'ThrottlingException').schedules.schedule(delivery)).rejects.toThrow('ThrottlingException');
  });
});

describe('FCM', () => {
  const answering = (status: number, body: object = {}) => {
    const requests: Array<{ url: string; init: RequestInit }> = [];
    const fetcher = (async (url: string, init: RequestInit) => {
      requests.push({ url, init });
      return new Response(JSON.stringify(body), { status });
    }) as never;
    return { requests, sender: new FcmPushSender('project', async () => 'access', fetcher) };
  };
  const fcm = (errorCode: string, more: object[] = []) => ({ error: { details: [{ '@type': 'type.googleapis.com/google.firebase.fcm.v1.FcmError', errorCode }, ...more] } });

  it('sends the message of the HTTP v1 API', async () => {
    const { requests, sender } = answering(200, { name: 'm' });
    expect(await sender.send(device, notification)).toEqual({ outcome: 'accepted' });
    expect(requests[0]?.url).toBe('https://fcm.googleapis.com/v1/projects/project/messages:send');
    expect((requests[0]?.init.headers as Record<string, string>).authorization).toBe('Bearer access');
  });

  it.each([
    [404, fcm('UNREGISTERED'), 'refused'],
    [403, fcm('SENDER_ID_MISMATCH'), 'refused'],
    // Too large, a bad key or a bad time: FCM uses the same code, and does not always say which field.
    [400, fcm('INVALID_ARGUMENT'), 'failed'],
    [400, fcm('INVALID_ARGUMENT', [{ fieldViolations: [{ field: 'message.token' }] }]), 'refused'],
    // Our mistake, not of the device: it must not cost everybody their devices.
    [400, fcm('INVALID_ARGUMENT', [{ fieldViolations: [{ field: 'message.data[0].value' }] }]), 'failed'],
    [401, {}, 'failed'],
    [429, fcm('QUOTA_EXCEEDED'), 'busy'],
    [503, fcm('UNAVAILABLE'), 'failed'],
  ])('answer %i %o is %s', async (status, body, outcome) => {
    expect(await answering(status, body).sender.send(device, notification)).toMatchObject({ outcome, status });
  });

  it('says why, and nothing of the token or of the answer', async () => {
    const { sender } = answering(401, { error: { status: 'UNAUTHENTICATED', message: 'token T is wrong', details: [{ errorCode: 'THIRD_PARTY_AUTH_ERROR' }] } });
    expect(await sender.send(device, notification)).toEqual({ outcome: 'failed', status: 401, code: 'THIRD_PARTY_AUTH_ERROR' });
    expect(await answering(503, { error: { status: 'UNAVAILABLE' } }).sender.send(device, notification)).toEqual({ outcome: 'failed', status: 503, code: 'UNAVAILABLE' });
  });

  it('nobody keeps trying past an hour after the time, however late it goes out', () => {
    const late = new Date('2026-12-24T19:29:00.000Z');
    const android = messageOf(device, notification, late) as Record<string, any>;
    expect(android.android).toEqual({ priority: 'HIGH', ttl: '60s' });
    const ios = messageOf({ ...device, platform: 'ios' }, notification, late) as Record<string, any>;
    expect(ios.apns.headers['apns-expiration']).toBe(String(Date.parse('2026-12-24T19:30:00.000Z') / 1000));
  });

  it('Android gets data only; iOS gets the title and lets the app fill in the time', () => {
    const android = messageOf(device, notification) as Record<string, any>;
    expect(android.notification).toBeUndefined();
    expect(android).toMatchObject({ token: 'T', data: { kind: 'reminder', category: 'chore', title: 'Levar o lixo', itemAt: delivery.fireAt, target: '{"kind":"task"}' }, android: { priority: 'HIGH' } });
    expect(Object.values(android.data).every((v) => typeof v === 'string')).toBe(true);
    const ios = messageOf({ ...device, platform: 'ios' }, notification) as Record<string, any>;
    expect(ios).toMatchObject({ notification: { title: 'Levar o lixo', body: 'Você tem um lembrete' }, apns: { payload: { aps: { category: 'reminder-chore', 'mutable-content': 1 } } } });
    expect(ios.apns.headers['apns-collapse-id'].length).toBeLessThanOrEqual(64);
  });

  it('with the details hidden there is only the text of the catalog', () => {
    const catalog = JSON.parse(readFileSync(new URL('../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json', import.meta.url), 'utf8')) as { textos: Record<string, Record<string, string>> };
    const { 'pt-BR': pt, 'en-US': en } = catalog.textos['reminders.notificationHidden'] as Record<string, string>;
    expect(HIDDEN_TEXT).toEqual({ 'pt-BR': pt, 'en-US': en });
    const ios = messageOf({ ...device, platform: 'ios', locale: 'en-US' }, { ...notification, details: null });
    expect('notification' in ios && ios.notification).toEqual({ body: 'You have a reminder' });
    expect(JSON.stringify(ios)).not.toMatch(/lixo|itemAt/);
  });
});

describe('queues', () => {
  const lines: string[] = [];
  const worker = createWorker({ service: 'x', side: 'command', env: 'test', stream: { write: (line) => void lines.push(line) } });

  it('a delivery goes through the queue and back, and its log has neither the family nor the token', async () => {
    const sent: Array<Record<string, unknown>> = [];
    await new SqsDeliveryQueue('url', { send: async (c: { input: Record<string, unknown> }) => void sent.push(c.input) } as never).send({ ...delivery, attempt: 2 }, 30);
    expect(sent[0]).toMatchObject({ QueueUrl: 'url', DelaySeconds: 30 });
    const got: unknown[] = [];
    const consume = createDeliveryConsumer(async (d) => (got.push(d), 'sent'), worker);
    expect(await consume({ Records: [{ messageId: '1', body: String(sent[0]?.MessageBody) }, { messageId: '2', body: '{}' }] })).toEqual({ batchItemFailures: [{ itemIdentifier: '2' }] });
    expect(got).toEqual([{ ...delivery, attempt: 2 }]);
    expect(lines.join('')).not.toContain('"F1"');
  });

  it('takes the events from the envelope of EventBridge', async () => {
    const got: string[] = [];
    const consume = createIntakeConsumer(async (e) => (got.push(e.type), 'ignored'), worker);
    await consume({ Records: [{ messageId: '1', body: JSON.stringify({ detail: { ...deliveryMessage(delivery), type: 'mfp.family.MemberJoined.v1' } }) }] });
    expect(got).toEqual(['mfp.family.MemberJoined.v1']);
  });

  it('measures each push by its outcome, and says why one was not accepted', () => {
    measureOf(worker)({ outcome: 'failed', status: 401, code: 'THIRD_PARTY_AUTH_ERROR' }, 1);
    expect(JSON.parse(lines.at(-1) as string)).toMatchObject({ outcome: 'failed', status: 401, code: 'THIRD_PARTY_AUTH_ERROR' });
    measureOf(worker)({ outcome: 'accepted' }, 1.5);
    expect(JSON.parse(lines.at(-1) as string)).toMatchObject({ ReminderPushSeconds: 1.5, outcome: 'accepted' });
  });
});

describe('composition', () => {
  const table = { SERVICE_ENV: 'dev', TABLE_NAME: 't', AWS_REGION: 'us-east-1' };
  it('refuses the memory store outside local, and what is missing (ADR-0067)', async () => {
    expect(() => createContainer(loadConfig({ SERVICE_ENV: 'test' }))).toThrow('ADR-0067');
    expect(() => loadConfig({ SERVICE_ENV: 'dev', STORE: 'memory' })).toThrow();
    expect(() => loadConfig({ ...table, FCM_PROJECT_ID: 'p' })).toThrow('go together');
    await expect(composeIntake(loadConfig(table))).rejects.toThrow('SCHEDULE_GROUP');
    await expect(composeDelivery(loadConfig({ ...table, REMINDER_KMS_KEY_ID: 'k' }), () => {})).rejects.toThrow('DELIVERY_QUEUE_URL');
  });
});
