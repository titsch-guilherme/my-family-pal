import { describe, expect, it } from 'vitest';
import { DynamoActionLog } from '../src/adapters/outbound/dynamodb/dynamo-action-log.ts';
import { DynamoConversationRepository } from '../src/adapters/outbound/dynamodb/dynamo-conversation-repository.ts';
import { createPersonalData } from '../src/application/personal-data.ts';
import { FakeTable, type Item } from './fake-table.ts';

const own = (user: string): Item[] => [
  { PK: `USER#${user}`, SK: 'CONV#a', conversationId: 'a', title: `Jantar de ${user}`, updatedAt: '2026-12-23T12:00:00.000Z' },
  { PK: `USER#${user}`, SK: 'CONV#old', conversationId: 'old', title: 'Antiga', updatedAt: '2025-01-01T00:00:00.000Z' },
  { PK: `USER#${user}#CONV#a`, SK: 'MSG#1', messageId: '1', role: 'user', createdAt: '2026-12-23T12:00:00.000Z', state: 'complete', parts: [{ type: 'text', text: 'Oi' }] },
  { PK: `USER#${user}#ACTIONS`, SK: '1', actionId: '1', userId: user, occurredAt: '2026-12-23T12:00:00.000Z', outcome: 'done', summary: 'Registrou o café', ttl: 1 },
];

describe('[RF-BKO-ACAO-007] what the assistant keeps about a person', () => {
  it('[RF-BKO-ACAO-007] C01 copies every conversation and action of the person, and nothing of anyone else', async () => {
    const table = new FakeTable([...own('g'), ...own('m')]);
    const data = await createPersonalData(new DynamoConversationRepository(table, 'agente', 'agente-shared'), new DynamoActionLog(table, 'agente'))({ userId: 'g', familyId: 'f' });
    expect(data).toMatchObject({
      conversations: [{ conversationId: 'a', messages: [{ parts: [{ text: 'Oi' }] }] }, { conversationId: 'old', messages: [] }],
      actions: [{ actionId: '1', summary: 'Registrou o café' }],
    });
    expect(JSON.stringify(data)).not.toContain('Jantar de m');
  });
});
