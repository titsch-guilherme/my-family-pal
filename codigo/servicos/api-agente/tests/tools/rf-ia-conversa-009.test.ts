import { describe, expect, it } from 'vitest';
import type { MessagePart } from '../../src/domain/conversation.ts';
import { contractErrors } from '../contract.ts';
import { KEY, as, conversation, makeApp, message } from '../helpers.ts';

const LIST = '/agent/v1/queries/ListConversations';
const GET = '/agent/v1/queries/GetConversation?conversationId=';

const seeded = async () => {
  const made = await makeApp();
  made.conversations.put('guilherme', conversation('conv-a', '2026-12-05T18:20:00.000Z'));
  made.conversations.put('guilherme', conversation('conv-b', '2026-12-08T13:01:00.000Z', [message('m1', [{ type: 'text', text: 'Almoço de hoje' }], 'user')]));
  made.conversations.put('marina', conversation('conv-m', '2026-12-07T09:01:00.000Z'));
  const ids = async (user: string): Promise<string[]> =>
    (await made.app.inject({ url: LIST, headers: as(user) })).json().items.map((item: { conversationId: string }) => item.conversationId);
  const command = (name: string, payload: object, headers: Record<string, string> = { 'idempotency-key': KEY }) =>
    made.app.inject({ method: 'POST', url: `/agent/v1/commands/${name}`, headers: { ...as('guilherme'), ...headers }, payload });
  return { ...made, ids, command };
};

describe('RF-IA-CONVERSA-009 Histórico de conversas', () => {
  it('[RF-IA-CONVERSA-009] C01 Lista de conversas', async () => {
    const { app } = await seeded();
    const body = (await app.inject({ url: LIST, headers: as('guilherme') })).json();
    expect(body).toEqual({
      items: [
        { conversationId: 'conv-b', title: 'Conversa conv-b', updatedAt: '2026-12-08T13:01:00.000Z' },
        { conversationId: 'conv-a', title: 'Conversa conv-a', updatedAt: '2026-12-05T18:20:00.000Z' },
      ],
    });
    expect(contractErrors('ListConversations', body)).toEqual([]);
  });

  it('pages with the cursor and refuses a limit outside the contract', async () => {
    const { app } = await seeded();
    const first = (await app.inject({ url: `${LIST}?limit=1`, headers: as('guilherme') })).json();
    expect(first.items).toHaveLength(1);
    const second = (await app.inject({ url: `${LIST}?limit=1&cursor=${first.nextCursor}`, headers: as('guilherme') })).json();
    expect(second.items[0].conversationId).toBe('conv-a');
    expect(second.nextCursor).toBeUndefined();
    const refused = await app.inject({ url: `${LIST}?limit=51`, headers: as('guilherme') });
    expect(refused.statusCode).toBe(400);
    expect(refused.json()).toMatchObject({ code: 'validation-failed', errors: [{ pointer: '?limit' }] });
  });

  it('[RF-IA-CONVERSA-009] C02 Histórico privado', async () => {
    const { app, ids, command } = await seeded();
    expect(await ids('marina')).toEqual(['conv-m']);
    expect(await ids('guilherme')).not.toContain('conv-m');
    const read = await app.inject({ url: `${GET}conv-m`, headers: as('guilherme') });
    expect(read.statusCode).toBe(404);
    // Same answer as for an id that does not exist, and nothing changes for the owner.
    expect((await command('DeleteConversation', { conversationId: 'conv-m' })).statusCode).toBe(200);
    expect(await ids('marina')).toEqual(['conv-m']);
  });

  it('[RF-IA-CONVERSA-009] C03 Retomar uma conversa', async () => {
    const { app, conversations } = await makeApp();
    const base = { pendingActionId: 'pa-1', state: 'pending', expiresAt: '2026-12-08T13:06:00.000Z' };
    const parts: MessagePart[] = [
      { type: 'text', text: 'Posso cancelar. Confirme no cartão.' },
      { ...base, type: 'confirmation', level: 'simple', titleKey: 'k', details: [], confirmLabelKey: 'k', actor: 'Guilherme' },
      { ...base, type: 'proposal', kind: 'recipe', title: 'Creme de abóbora', items: [], saveEnabled: true },
      { ...base, type: 'confirmation', state: 'confirmed', level: 'simple', titleKey: 'k', details: [], confirmLabelKey: 'k', actor: 'Guilherme' },
    ];
    conversations.put('guilherme', conversation('conv-c', '2026-12-08T13:01:00.000Z', [message('m1', parts)]));
    const body = (await app.inject({ url: `${GET}conv-c`, headers: as('guilherme') })).json();
    expect(body.messages[0].parts.map((part: MessagePart) => part.state)).toEqual([undefined, 'expired', 'expired', 'confirmed']);
    expect(contractErrors('GetConversation', body)).toEqual([]);
  });

  it('[RF-IA-CONVERSA-009] C05 Apagar uma conversa', async () => {
    const { app, ids, command } = await seeded();
    const response = await command('DeleteConversation', { conversationId: 'conv-b' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ commandId: KEY, status: 'completed', result: { ok: true } });
    expect(await ids('guilherme')).toEqual(['conv-a']);
    expect((await app.inject({ url: `${GET}conv-b`, headers: as('guilherme') })).statusCode).toBe(404);
    // A retry of the same command gets the same answer.
    expect((await command('DeleteConversation', { conversationId: 'conv-b' })).json()).toEqual(response.json());
  });

  it('[RF-IA-CONVERSA-009] C06 Apagar todas as conversas', async () => {
    const { ids, command } = await seeded();
    expect((await command('DeleteAllConversations', {})).json()).toMatchObject({ result: { ok: true } });
    expect(await ids('guilherme')).toEqual([]);
    expect(await ids('marina')).toEqual(['conv-m']);
  });

  it('[RF-IA-CONVERSA-009] C07 Retenção', async () => {
    const { app, conversations } = await makeApp();
    // Now is 2026-12-08T13:30Z: 90 days earlier is 2026-09-09T13:30Z.
    conversations.put('guilherme', conversation('kept', '2026-09-09T13:30:00.001Z'));
    conversations.put('guilherme', conversation('expired', '2026-09-09T13:30:00.000Z'));
    const { items } = (await app.inject({ url: LIST, headers: as('guilherme') })).json();
    expect(items.map((item: { conversationId: string }) => item.conversationId)).toEqual(['kept']);
    expect((await app.inject({ url: `${GET}expired`, headers: as('guilherme') })).statusCode).toBe(404);
  });

  it('commands need an Idempotency-Key and a body of the contract', async () => {
    const { ids, command } = await seeded();
    expect((await command('DeleteConversation', { conversationId: 'conv-b' }, {})).statusCode).toBe(400);
    expect((await command('DeleteConversation', {})).statusCode).toBe(400);
    expect((await command('DeleteAllConversations', { userId: 'marina' })).statusCode).toBe(400);
    expect(await ids('guilherme')).toEqual(['conv-b', 'conv-a']);
  });
});
