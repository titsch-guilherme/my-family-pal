import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createConfirmationEmailHandler, parseWaitlistEvent } from '../src/adapters/inbound/sqs/confirmation-email-handler.ts';
import { createSesNotificationHandler, rejectionsOf } from '../src/adapters/inbound/sqs/ses-notification-handler.ts';
import { createHmacTokenKeys } from '../src/adapters/outbound/crypto/hmac-token-keys.ts';
import { DynamoRequestCounter } from '../src/adapters/outbound/dynamodb/dynamo-request-counter.ts';
import { DynamoWaitlistRepository } from '../src/adapters/outbound/dynamodb/dynamo-waitlist-repository.ts';
import { ConcurrentChangeError } from '../src/ports/waitlist.ts';
import { createSesMailer } from '../src/adapters/outbound/ses/ses-mailer.ts';
import { newEntry } from '../src/domain/waitlist-entry.ts';
import { loadConfig } from '../src/main/config.ts';
import { LOCAL_WAITLIST_SECRET } from '../src/main/local.ts';
import { resolveSecrets } from '../src/main/secrets.ts';
import { workerFor } from '../src/main/worker.ts';
import { JOIN, START, makeApp, testConfig, tokenFrom } from './helpers.ts';

const keys = createHmacTokenKeys(LOCAL_WAITLIST_SECRET);
const silent = workerFor({ ...testConfig, logLevel: 'silent' }, 'test');

describe('token keys (ADR-0037 §3)', () => {
  it('tokens fit the contract pattern, are stable for a nonce and differ by purpose; the email hash is not the email', () => {
    const token = keys.confirmToken('01JF8Y00000000000000000001', 'nonce');
    expect(token).toMatch(/^[A-Za-z0-9_-]{22,128}$/);
    expect(keys.confirmToken('01JF8Y00000000000000000001', 'nonce')).toBe(token);
    expect(keys.leaveToken('01JF8Y00000000000000000001', 'nonce')).not.toBe(token);
    expect(keys.hashEmail('ana@example.com')).not.toContain('ana');
    expect(createHmacTokenKeys(`${LOCAL_WAITLIST_SECRET}-other`).hashEmail('ana@example.com')).not.toBe(keys.hashEmail('ana@example.com'));
    expect(() => createHmacTokenKeys('short')).toThrow();
  });
});

describe('configuration', () => {
  it('outside local/test it needs the secret, DynamoDB and SES', () => {
    expect(() => loadConfig({ SERVICE_ENV: 'dev', TABLE_NAME: 't', MAIL_FROM: 'f', SES_CONFIGURATION_SET: 'c' })).toThrow(/WAITLIST_SECRET/);
    expect(() => loadConfig({ SERVICE_ENV: 'prod', TABLE_NAME: 't', WAITLIST_SECRET: 'x'.repeat(40), MAILER: 'memory' })).toThrow(/MAILER=memory/);
    expect(loadConfig({ SERVICE_ENV: 'prod', TABLE_NAME: 't', WAITLIST_SECRET: 'x'.repeat(40), MAIL_FROM: 'f', SES_CONFIGURATION_SET: 'c' })).toMatchObject({
      store: 'dynamodb',
      mailer: 'ses',
    });
  });
});

const entry = () =>
  newEntry({
    entryId: '01JF8Y00000000000000000001',
    eventId: '01JF8Y00000000000000000002',
    email: 'ana@example.com',
    emailHash: 'EH',
    locale: 'en-US',
    consentTextVersion: 'wl-2026-12-08',
    tokens: { confirmNonce: 'cn', confirmTokenHash: 'CT', leaveNonce: 'ln', leaveTokenHash: 'LT' },
    now: START,
  });

/** Document client double: the email lookup belongs to `entryId`; transactions are recorded in `sent`. */
const lookupOwnedBy = (entryId: string, sent: unknown[]) => ({
  send: (command: unknown) => {
    const input = (command as { input: { TransactItems?: unknown; Key?: { PK: string } } }).input;
    if (input.TransactItems) return (sent.push(command), Promise.resolve({}));
    return Promise.resolve(input.Key?.PK.startsWith('EMAIL#') ? { Item: { entryId } } : {});
  },
});

describe('DynamoDB repository (ADR-0020)', () => {
  it('writes entry, lookups and outbox in one transaction, with the TTL only while pending', async () => {
    const sent: Array<{ input: { TransactItems: Array<{ Put?: { Item: Record<string, unknown> }; Delete?: { Key: Record<string, unknown> } }> } }> = [];
    const repo = new DynamoWaitlistRepository({ send: (command) => (sent.push(command as never), Promise.resolve({})) }, 'table');
    const { entry: pending, events } = entry();
    await repo.save({ entry: pending, expectedVersion: null, events, meta: { correlationId: 'c', actorType: 'user' } });
    const items = sent[0]?.input.TransactItems.map((i) => i.Put?.Item) ?? [];
    expect(items.map((i) => `${String(i?.PK)}|${String(i?.SK)}`)).toEqual([
      'ENTRY#01JF8Y00000000000000000001|ENTRY',
      'EMAIL#EH|EMAIL',
      'TOKEN#CT|TOKEN',
      'TOKEN#LT|TOKEN',
      'ENTRY#01JF8Y00000000000000000001|EVENT#01JF8Y00000000000000000002',
    ]);
    const expiresAt = Date.parse(pending.confirmationExpiresAt) / 1000;
    expect(items[0]?.expiresAt).toBe(expiresAt);
    expect((items[4]?.detail as { familyid?: string; data: unknown }).familyid).toBeUndefined();
    expect(JSON.stringify(items[4])).not.toContain('example.com');

    await repo.save({ entry: { ...pending, status: 'confirmed', confirmedAt: START.toISOString(), version: 2 }, expectedVersion: 1, events: [], meta: { correlationId: 'c', actorType: 'user' } });
    const confirmed = sent[1]?.input.TransactItems.map((i) => i.Put?.Item) ?? [];
    expect(confirmed[0]?.expiresAt).toBeUndefined();
    expect(confirmed[1]?.expiresAt).toBeUndefined();
    expect(confirmed[2]?.expiresAt).toBe(expiresAt);
    expect(confirmed[3]?.expiresAt).toBeUndefined();

    const owned = new DynamoWaitlistRepository(lookupOwnedBy(pending.entryId, sent), 'table');
    await owned.remove({ entry: pending, events: [], meta: { correlationId: 'c', actorType: 'user' } });
    expect(sent[2]?.input.TransactItems.map((i) => i.Delete?.Key.PK)).toEqual(['ENTRY#01JF8Y00000000000000000001', 'EMAIL#EH', 'TOKEN#CT', 'TOKEN#LT']);
  });

  it('removing an entry leaves alone an email lookup that a newer entry holds (no cancelled transaction)', async () => {
    const sent: Array<{ input: { TransactItems: Array<{ Delete?: { Key: Record<string, unknown> } }> } }> = [];
    const { entry: pending } = entry();
    const repo = new DynamoWaitlistRepository(lookupOwnedBy('01JF8Y0000000000000000000N', sent), 'table');
    await repo.remove({ entry: pending, events: [], meta: { correlationId: 'c', actorType: 'user' } });
    expect(sent[0]?.input.TransactItems.map((i) => i.Delete?.Key.PK)).toEqual(['ENTRY#01JF8Y00000000000000000001', 'TOKEN#CT', 'TOKEN#LT']);
  });

  it('a cancelled removal becomes a concurrent change', async () => {
    const { entry: pending } = entry();
    const cancelled = Object.assign(new Error('cancelled'), { name: 'TransactionCanceledException' });
    const repo = new DynamoWaitlistRepository(
      { send: (command) => ((command as { input: { TransactItems?: unknown } }).input.TransactItems ? Promise.reject(cancelled) : Promise.resolve({})) },
      'table',
    );
    await expect(repo.remove({ entry: pending, events: [], meta: { correlationId: 'c', actorType: 'user' } })).rejects.toBeInstanceOf(ConcurrentChangeError);
  });

  it('a new entry may take an address whose lookup outlived its expired entry (TTL deletes them apart)', async () => {
    const sent: Array<{ input: { TransactItems: Array<{ Put?: { Item: Record<string, unknown>; ConditionExpression?: string; ExpressionAttributeValues?: Record<string, unknown> } }> } }> = [];
    const repo = new DynamoWaitlistRepository({ send: (command) => (sent.push(command as never), Promise.resolve({})) }, 'table');
    const { entry: pending, events } = entry();
    await repo.save({ entry: pending, expectedVersion: null, events, meta: { correlationId: 'c', actorType: 'user' } });
    const lookup = sent[0]?.input.TransactItems[1]?.Put;
    expect(lookup?.Item.PK).toBe('EMAIL#EH');
    expect(lookup?.ConditionExpression).toBe('attribute_not_exists(PK) OR entryId = :id OR expiresAt <= :now');
    expect(lookup?.ExpressionAttributeValues?.[':now']).toBe(Math.floor(Date.parse(pending.requestedAt) / 1000));
  });

  it('a token lookup that no longer matches its entry is ignored', async () => {
    const { entry: stored } = entry();
    const get = (key: { PK: string }) =>
      key.PK.startsWith('TOKEN#') ? { Item: { entryId: stored.entryId, kind: 'confirm' } } : { Item: { PK: 'ENTRY#x', ...stored } };
    const repo = new DynamoWaitlistRepository({ send: (command) => Promise.resolve(get((command as { input: { Key: { PK: string } } }).input.Key)) }, 'table');
    expect((await repo.findByTokenHash('CT'))?.kind).toBe('confirm');
    expect(await repo.findByTokenHash('OLD')).toBeUndefined();
  });
});

describe('SES', () => {
  it('sends text and HTML with the configuration set and the RFC 8058 headers', async () => {
    const commands: Array<{ input: Record<string, unknown> }> = [];
    const mailer = createSesMailer({ from: 'My Family Pal <no-reply@my-family-pal.com>', configurationSet: 'cs', client: { send: (c) => (commands.push(c as never), Promise.resolve({})) } });
    await mailer.send({ to: 'ana@example.com', subject: 's', text: 't', html: 'h', unsubscribeUrl: 'https://my-family-pal.com/api/waitlist/v1/unsubscribe?t=x' });
    expect(commands[0]?.input).toMatchObject({
      FromEmailAddress: 'My Family Pal <no-reply@my-family-pal.com>',
      Destination: { ToAddresses: ['ana@example.com'] },
      ConfigurationSetName: 'cs',
      Content: { Simple: { Headers: [{ Name: 'List-Unsubscribe', Value: '<https://my-family-pal.com/api/waitlist/v1/unsubscribe?t=x>' }, { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' }] } },
    });
  });

  it('reads permanent bounces and complaints from the SNS envelope, not transient bounces', () => {
    const sns = (message: unknown) => JSON.stringify({ Type: 'Notification', Message: JSON.stringify(message) });
    expect(rejectionsOf(sns({ eventType: 'Bounce', bounce: { bounceType: 'Permanent', bouncedRecipients: [{ emailAddress: 'a@x.com' }] } }))).toEqual([{ email: 'a@x.com', reason: 'bounced' }]);
    expect(rejectionsOf(sns({ eventType: 'Bounce', bounce: { bounceType: 'Transient', bouncedRecipients: [{ emailAddress: 'a@x.com' }] } }))).toEqual([]);
    expect(rejectionsOf(sns({ notificationType: 'Complaint', complaint: { complainedRecipients: [{ emailAddress: 'b@x.com' }] } }))).toEqual([{ email: 'b@x.com', reason: 'complained' }]);
    expect(rejectionsOf(sns({ eventType: 'Delivery' }))).toEqual([]);
  });

  it('a failed notification goes back to the queue', async () => {
    const lines: string[] = [];
    const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write: (line: string) => void lines.push(line) } });
    const handler = createSesNotificationHandler(() => Promise.reject(new Error('boom')), worker);
    const body = JSON.stringify({ Message: JSON.stringify({ eventType: 'Complaint', complaint: { complainedRecipients: [{ emailAddress: 'b@x.com' }] } }) });
    expect(await handler({ Records: [{ messageId: 'm1', body }] })).toEqual({ batchItemFailures: [{ itemIdentifier: 'm1' }] });
    expect(lines.filter((line) => line.includes('"EventFailed":1'))).toHaveLength(1);
    expect(lines.join('')).not.toContain('b@x.com');
  });
});

describe('confirmation email reaction', () => {
  const cloudEvent = (type: string, data: unknown) =>
    JSON.stringify({ detail: { specversion: '1.0', id: 'e1', type, source: 'mfp/servico-lista-de-espera', time: START.toISOString(), correlationid: 'c', aggregateid: 'a', actortype: 'user', data } });

  it('sends for WaitlistSignupRequested and ignores the other events', async () => {
    const calls: string[] = [];
    const handler = createConfirmationEmailHandler((e) => (calls.push(e.entryId), Promise.resolve('sent')), silent);
    const result = await handler({
      Records: [
        { messageId: '1', body: cloudEvent('mfp.waitlist.WaitlistSignupRequested.v1', { entryId: 'E1' }) },
        { messageId: '2', body: cloudEvent('mfp.waitlist.WaitlistSignupConfirmed.v1', { entryId: 'E2' }) },
        { messageId: '3', body: 'not json' },
      ],
    });
    expect(calls).toEqual(['E1']);
    expect(result.batchItemFailures).toEqual([{ itemIdentifier: '3' }]);
    expect(() => parseWaitlistEvent('{}')).toThrow();
  });
});

describe('request counter (ADR-0037 §6)', () => {
  it('adds one hit atomically to the window of a hashed source, expiring one window after it closes', async () => {
    const sent: Array<{ input: { Key: { PK: string }; UpdateExpression: string; ExpressionAttributeValues: Record<string, number> } }> = [];
    const counter = new DynamoRequestCounter({ send: (command) => (sent.push(command as never), Promise.resolve({ Attributes: { hits: 3 } })) }, 'table');
    const source = keys.hashSource('203.0.113.7');
    expect(source).not.toContain('203.0.113.7');
    expect(await counter.hit(source, START, 600_000)).toBe(3);
    expect(sent[0]?.input.Key.PK).toBe(`RATE#${source}#${START.getTime()}`);
    expect(sent[0]?.input.UpdateExpression).toContain('ADD hits :one');
    expect(sent[0]?.input.ExpressionAttributeValues[':ttl']).toBe(START.getTime() / 1000 + 1200);
  });
});

describe('secrets at cold start', () => {
  it('reads the secrets named by <NAME>_ID and keeps a value already given', async () => {
    const read = (id: string) => Promise.resolve(`value-of-${id}`);
    expect(await resolveSecrets({ WAITLIST_SECRET_ID: 'mfp/dev/waitlist/hmac-secret', PSEUDONYM_SECRET_ID: 'p' }, read)).toMatchObject({
      WAITLIST_SECRET: 'value-of-mfp/dev/waitlist/hmac-secret',
      PSEUDONYM_SECRET: 'value-of-p',
    });
    expect(await resolveSecrets({ WAITLIST_SECRET: 'given', WAITLIST_SECRET_ID: 'x' }, () => Promise.reject(new Error('not read')))).toMatchObject({ WAITLIST_SECRET: 'given' });
  });
});

describe('alteração concorrente (DEC-335)', () => {
  it('tenta de novo e, se a concorrência continua, responde 409 em vez de 500', async () => {
    const { post, entries } = await makeApp();
    let calls = 0;
    entries.save = () => {
      calls += 1;
      return Promise.reject(new ConcurrentChangeError());
    };
    const response = await post('JoinWaitlist', JOIN);
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: 'concurrent-update' });
    expect(calls).toBe(3);
  });

  it('uma concorrência passageira se resolve na nova tentativa', async () => {
    const { post, entries } = await makeApp();
    const save = entries.save.bind(entries);
    let calls = 0;
    entries.save = (commit) => {
      calls += 1;
      return calls === 1 ? Promise.reject(new ConcurrentChangeError()) : save(commit);
    };
    expect((await post('JoinWaitlist', JOIN)).statusCode).toBe(200);
    expect(calls).toBe(2);
  });

  it('cr01 LND-008: LeaveWaitlist cancelled by a concurrent change tries again and keeps the uniform answer', async () => {
    const { post, mailer, entries, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const token = tokenFrom(mailer.sent[0]?.text ?? '', 'leave');
    const remove = entries.remove.bind(entries);
    let calls = 0;
    entries.remove = (commit) => {
      calls += 1;
      return calls === 1 ? Promise.reject(new ConcurrentChangeError()) : remove(commit);
    };
    expect((await post('LeaveWaitlist', { token })).statusCode).toBe(200);
    expect(calls).toBe(2);
    expect(await entries.findByEmailHash(keys.hashEmail('ana@example.com'))).toBeUndefined();
    expect(entries.outbox.at(-1)?.type).toBe('WaitlistEntryRemoved');
  });
});
