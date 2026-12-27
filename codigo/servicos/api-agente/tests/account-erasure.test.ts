import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createAccountErasureHandler } from '../src/adapters/inbound/sqs/account-erasure-handler.ts';
import { DynamoControlsStore } from '../src/adapters/outbound/dynamodb/admin/dynamo-controls-store.ts';
import { DynamoConversationRepository } from '../src/adapters/outbound/dynamodb/dynamo-conversation-repository.ts';
import { DynamoUsageRepository } from '../src/adapters/outbound/dynamodb/dynamo-usage-repository.ts';
import { createAccountErasure } from '../src/application/erase-account.ts';
import { FakeTable, type Item } from './fake-table.ts';

const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write() {} } });

const own = (user: string): Item[] => [
  { PK: `USER#${user}`, SK: 'CONV#a', conversationId: 'a' },
  // Out of the retention window, but still in the table.
  { PK: `USER#${user}`, SK: 'CONV#old', conversationId: 'old', updatedAt: '2025-01-01T00:00:00.000Z' },
  { PK: `USER#${user}`, SK: 'SENT#1' },
  { PK: `USER#${user}`, SK: 'ACTION#1', conversationId: 'a' },
  { PK: `USER#${user}`, SK: 'ACTION#2', conversationId: 'gone' },
  { PK: `USER#${user}`, SK: 'SHARED#1', conversationId: 'gone' },
  { PK: `USER#${user}`, SK: 'USAGE#2026-12-23' },
  { PK: `USER#${user}#CONV#a`, SK: 'MSG#1' },
  { PK: `USER#${user}#CONV#old`, SK: 'MSG#1' },
];
const audit: Item = { PK: 'USER#g#ACTIONS', SK: '1' };

const event = (type: string, data: object = { userId: 'g' }) => ({ specversion: '1.0', id: type, type, source: 's', subject: 'user/g', familyid: 'none', time: '2026-12-23T12:00:00.000Z', data });
const sqs = (...events: object[]) => ({ Records: events.map((detail, i) => ({ messageId: `m${i}`, body: JSON.stringify({ detail }) })) });

const setup = () => {
  const table = new FakeTable([...own('g'), audit, ...own('m')]);
  return { table, handler: createAccountErasureHandler(createAccountErasure(new DynamoConversationRepository(table, 'agente', 'agente-shared'), new DynamoUsageRepository(table, 'agente'), new DynamoControlsStore(table, 'agente')), worker) };
};

describe('a deleted account takes its history of the assistant along (RN-IDF-AUTH-010, RN-IA-CONVERSA-010)', () => {
  it('erases everything of the person but the audit, nothing of anyone else, and a second delivery is harmless', async () => {
    const { table, handler } = setup();
    for (let delivery = 1; delivery <= 2; delivery += 1) {
      expect(await handler(sqs(event('mfp.family.UserAccountDeleted.v1')))).toEqual({ batchItemFailures: [] });
      expect(table.items).toEqual([audit, ...own('m')]);
    }
  });

  it('ignores the other events, and sends back to the queue what failed', async () => {
    const { table, handler } = setup();
    table.failMessagesDelete = true;
    const events = [event('mfp.family.UserAccountRegistered.v1'), event('mfp.family.UserAccountDeleted.v1'), event('mfp.family.UserAccountDeleted.v1', {})];
    expect(await handler(sqs(...events))).toEqual({ batchItemFailures: [{ itemIdentifier: 'm1' }, { itemIdentifier: 'm2' }] });
    table.failMessagesDelete = false;
    expect(await handler(sqs(events[1]!))).toEqual({ batchItemFailures: [] });
    expect(table.items).toEqual([audit, ...own('m')]);
  });

  it('what the team set and counted about them goes too, and what is of someone else stays', async () => {
    const { table, handler } = setup();
    const pause = (SK: string) => ({ PK: 'SETTINGS#PAUSES', SK });
    const signal = (userId: string) => ({ PK: 'USAGE#SIGNALS', SK: `2026-12-23T10:00:00.000Z#${userId}`, userId });
    const exception = (family: string) => ({ PK: 'SETTINGS#EXCEPTIONS', SK: `FAMILY#${family}` });
    table.items = [pause('USER#g'), pause('USER#m'), pause('FAMILY#f'), pause('FAMILY#other'), signal('g'), signal('m'), exception('f'), exception('other')];
    await handler(sqs(event('mfp.family.UserAccountDeleted.v1'), event('mfp.family.FamilyDeleted.v1', { familyId: 'f' })));
    expect(table.items).toEqual([pause('USER#m'), pause('FAMILY#other'), signal('m'), exception('other')]);
  });

  it('a deleted family keeps its costs for the totals of the team, without its name', async () => {
    const { table, handler } = setup();
    const use = (family: string, month: string) => ({ PK: `FAMILY#${family}`, SK: `USAGE#${month}`, usageMonth: month, microUsd: 5 });
    table.items = [{ ...use('f', '2026-11'), familyName: 'Souza' }, { ...use('f', '2026-12'), familyName: 'Souza' }, { ...use('other', '2026-12'), familyName: 'Lima' }];
    expect(await handler(sqs(event('mfp.family.FamilyDeleted.v1', { familyId: 'f' })))).toEqual({ batchItemFailures: [] });
    expect(new Set(table.items)).toEqual(new Set([use('f', '2026-11'), use('f', '2026-12'), { ...use('other', '2026-12'), familyName: 'Lima' }]));
  });

  it('a deleted family leaves its name in no alert and in no pause of its people, who may still have an account', async () => {
    const { table, handler } = setup();
    const signal = (family: string, familyName: string): Item => ({ PK: 'USAGE#SIGNALS', SK: `2026-12-23T10:00:00.000Z#of-${family}`, userId: `of-${family}`, familyId: family, familyName });
    const pause = (family: string, familyName: string): Item => ({ PK: 'SETTINGS#PAUSES', SK: `USER#of-${family}`, scope: 'user', userId: `of-${family}`, familyId: family, familyName, until: null });
    table.items = [signal('f', 'Souza'), signal('other', 'Lima'), pause('f', 'Souza'), pause('other', 'Lima')];
    for (let delivery = 1; delivery <= 2; delivery += 1) {
      expect(await handler(sqs(event('mfp.family.FamilyDeleted.v1', { familyId: 'f' })))).toEqual({ batchItemFailures: [] });
      expect(new Set(table.items)).toEqual(new Set([signal('f', 'f'), signal('other', 'Lima'), pause('f', 'f'), pause('other', 'Lima')]));
    }
  });
});
