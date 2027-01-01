import { describe, expect, it } from 'vitest';
import { DynamoConversationRepository } from '../src/adapters/outbound/dynamodb/dynamo-conversation-repository.ts';
import { DynamoUsageRepository } from '../src/adapters/outbound/dynamodb/dynamo-usage-repository.ts';
import type { Message } from '../src/domain/conversation.ts';
import type { NewTurn } from '../src/ports/conversation-repository.ts';
import { FakeTable, type Item } from './fake-table.ts';

const head = (user: string, id: string, updatedAt: string): Item => ({ PK: `USER#${user}`, SK: `CONV#${id}`, conversationId: id, title: id, updatedAt, expiresAt: 1 });
const messages = (user: string, id: string, count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    PK: `USER#${user}#CONV#${id}`,
    SK: `MSG#${String(i).padStart(3, '0')}`,
    messageId: String(i).padStart(3, '0'),
    role: 'user',
    createdAt: '2026-12-08T12:00:00.000Z',
    state: 'complete',
    parts: [],
  }));

const setup = (pageSize?: number) => {
  const table = new FakeTable(
    [
      head('g', 'a', '2026-12-05T00:00:00.000Z'),
      head('g', 'b', '2026-12-08T00:00:00.000Z'),
      head('g', 'old', '2026-01-01T00:00:00.000Z'),
      head('m', 'c', '2026-12-07T00:00:00.000Z'),
      ...messages('g', 'b', 60),
      ...messages('m', 'c', 2),
    ],
    pageSize,
  );
  return { table, repository: new DynamoConversationRepository(table, 'agente', 'agente-shared') };
};
const updatedAfter = '2026-09-09T00:00:00.000Z';

describe('DynamoConversationRepository', () => {
  it('lists newest first, only the owner and the retention window, without storage fields', async () => {
    const { repository } = setup();
    expect(await repository.list('g', { updatedAfter, limit: 10 })).toEqual({
      items: [
        { conversationId: 'b', title: 'b', updatedAt: '2026-12-08T00:00:00.000Z' },
        { conversationId: 'a', title: 'a', updatedAt: '2026-12-05T00:00:00.000Z' },
      ],
    });
  });

  it('continues from the cursor, which fits the contract and never changes the owner', async () => {
    const { repository } = setup();
    const { nextCursor = '' } = await repository.list('g', { updatedAfter, limit: 1 });
    expect(nextCursor.length).toBeGreaterThan(0);
    expect(nextCursor.length).toBeLessThanOrEqual(200);
    expect((await repository.list('g', { updatedAfter, limit: 1, cursor: nextCursor })).items[0]?.conversationId).toBe('a');
    expect((await repository.list('m', { updatedAfter, limit: 5, cursor: nextCursor })).items.map((c) => c.conversationId)).toEqual(['c']);
    await expect(repository.list('g', { updatedAfter, limit: 1, cursor: 'x' })).rejects.toMatchObject({ status: 400 });
  });

  it('ends the list when the retention window passed the cursor between two pages', async () => {
    const { repository } = setup();
    const { nextCursor = '' } = await repository.list('g', { updatedAfter, limit: 1 });
    expect(await repository.list('g', { updatedAfter: '2026-12-08T00:00:00.000Z', limit: 1, cursor: nextCursor })).toEqual({ items: [] });
  });

  it('reads every page of messages in order, and nothing for someone else', async () => {
    const { repository } = setup(25);
    const found = await repository.find('g', 'b');
    expect(found?.messages.map((m) => m.messageId)).toEqual(messages('g', 'b', 60).map((m) => m.messageId));
    expect(found?.messages[0]).not.toHaveProperty('PK');
    expect(await repository.find('m', 'b')).toBeUndefined();
  });

  it('deletes the conversation and all its messages, repeating what the batch refused', async () => {
    const { table, repository } = setup();
    table.refuseNext = 3;
    await repository.delete('g', 'b');
    expect(table.items.filter((item) => item.PK.includes('#CONV#b') || item.SK === 'CONV#b')).toEqual([]);
    expect(await repository.find('m', 'c')).toBeDefined();
  });

  it('keeps the conversation listed when the messages could not be deleted, so a retry finishes it', async () => {
    const { table, repository } = setup();
    table.failMessagesDelete = true;
    await expect(repository.deleteAll('g')).rejects.toThrow();
    table.failMessagesDelete = false;
    expect((await repository.list('g', { updatedAfter, limit: 10 })).items).toHaveLength(2);
    await repository.deleteAll('g');
    expect(table.items.every((item) => item.PK.startsWith('USER#m'))).toBe(true);
  });

  it('reads only the newest messages when asked to, oldest first', async () => {
    const { repository } = setup(25);
    expect((await repository.find('g', 'b', 30))?.messages.map((m) => m.messageId)).toEqual(messages('g', 'b', 60).slice(30).map((m) => m.messageId));
  });
});

describe('one request of a conversation', () => {
  const at = (minute: number) => `2026-12-08T12:${String(minute).padStart(2, '0')}:00.000Z`;
  const request = (messageId: string): Message => ({ messageId, role: 'user', createdAt: at(0), state: 'complete', parts: [{ type: 'text', text: 'oi' }] });
  const answer = (messageId: string, state: Message['state'] = 'streaming'): Message => ({ messageId, role: 'assistant', createdAt: at(0), state, parts: [] });
  const turn = (conversationId: string, n: number, minute: number, title?: string): NewTurn => ({
    conversationId,
    ...(title ? { title } : {}),
    clientMessageId: `client-${n}`,
    messages: [request(`m${n}-1`), answer(`m${n}-2`)],
    now: at(minute),
    retainedAfter: updatedAfter,
    busyUntil: at(minute + 2),
  });

  it('starts a conversation, refuses another request meanwhile, and frees it at the end', async () => {
    const { repository } = setup();
    expect(await repository.startTurn('g', turn('new', 1, 0, 'oi'))).toEqual({ state: 'started' });
    expect(await repository.startTurn('g', turn('new', 2, 1))).toEqual({ state: 'busy' });
    expect(await repository.startTurn('g', turn('new', 1, 1))).toEqual({ state: 'duplicate', conversationId: 'new', messageId: 'm1-2' });

    await repository.finishTurn('g', 'new', answer('m1-2', 'complete'), { updatedAt: at(1), preview: 'Oi!' });
    const found = await repository.find('g', 'new');
    expect(found).toMatchObject({ title: 'oi', updatedAt: at(1), messages: [{ messageId: 'm1-1' }, { messageId: 'm1-2', state: 'complete' }] });
    expect((await repository.list('g', { updatedAfter, limit: 1 })).items).toEqual([{ conversationId: 'new', title: 'oi', updatedAt: at(1), preview: 'Oi!' }]);
    expect(await repository.startTurn('g', turn('new', 2, 1))).toEqual({ state: 'started' });
  });

  it('a new attempt takes the place of the failed one, and never of an answer that came', async () => {
    const { repository } = setup();
    await repository.startTurn('g', turn('new', 1, 0, 'oi'));
    await repository.finishTurn('g', 'new', answer('m1-2', 'failed'), { updatedAt: at(1) });
    const again = (n: number, minute: number): NewTurn => ({ ...turn('new', 1, minute), clientMessageId: `client-${n}` });
    expect(await repository.startTurn('g', again(2, 2))).toEqual({ state: 'started' });
    await repository.finishTurn('g', 'new', answer('m1-2', 'complete'), { updatedAt: at(3) });
    expect(await repository.startTurn('g', again(3, 4))).toEqual({ state: 'busy' });
    expect((await repository.find('g', 'new'))?.messages).toMatchObject([{ messageId: 'm1-1' }, { messageId: 'm1-2', state: 'complete' }]);
    // The first one sent again finds the answer there is.
    expect(await repository.findSent('g', 'client-1')).toEqual({ conversationId: 'new', messageId: 'm1-2' });
  });

  it('a request that never finished holds the conversation only until its deadline', async () => {
    const { repository } = setup();
    await repository.startTurn('g', turn('b', 1, 0));
    expect(await repository.startTurn('g', turn('b', 2, 2))).toEqual({ state: 'started' });
    // The first one wakes up late: its answer is not written over the second.
    await repository.finishTurn('g', 'b', answer('m1-2', 'complete'), { updatedAt: at(3) });
    expect((await repository.find('g', 'b'))?.messages.find((m) => m.messageId === 'm1-2')?.state).toBe('streaming');
  });

  it("does not start in a conversation of someone else, deleted or out of the history, and writes nothing", async () => {
    const { table, repository } = setup();
    const before = table.items.length;
    for (const id of ['c', 'gone', 'old']) expect(await repository.startTurn('g', turn(id, 1, 0))).toEqual({ state: 'missing' });
    expect(table.items).toHaveLength(before);
  });

  it('the answer and "Parar" written at the same instant are both kept', async () => {
    const { table, repository } = setup();
    await repository.startTurn('g', turn('b', 1, 0));
    table.conflicts = 2;
    await repository.requestStop('g', 'b', 'm1-2');
    expect(await repository.stopRequested('g', 'b', 'm1-2')).toBe(true);
    table.conflicts = 2;
    await repository.finishTurn('g', 'b', { ...answer('m1-2', 'interrupted'), filtered: true }, { updatedAt: at(1) });
    expect((await repository.find('g', 'b'))?.messages.at(-1)).toMatchObject({ messageId: 'm1-2', state: 'interrupted', filtered: true });
  });

  it('a first request sent twice at once is being answered, and not missing', async () => {
    const { table, repository } = setup();
    table.conflicts = 1;
    expect(await repository.startTurn('g', turn('new', 1, 0, 'oi'))).toEqual({ state: 'busy' });
  });

  it('is stopped by its owner, or by deleting the conversation', async () => {
    const { table, repository } = setup();
    await repository.startTurn('g', turn('b', 1, 0));
    await repository.requestStop('m', 'b', 'm1-2');
    await repository.requestStop('g', 'b', 'another');
    expect(await repository.stopRequested('g', 'b', 'm1-2')).toBe(false);
    await repository.requestStop('g', 'b', 'm1-2');
    expect(await repository.stopRequested('g', 'b', 'm1-2')).toBe(true);

    await repository.delete('g', 'b');
    expect(await repository.stopRequested('g', 'b', 'm1-2')).toBe(true);
    await repository.finishTurn('g', 'b', answer('m1-2', 'complete'), { updatedAt: at(1) });
    expect(table.items.filter((item) => item.PK === 'USER#g#CONV#b')).toEqual([]);
  });

  it('waits for one touch: decided once, with one outcome, and cleared by another request', async () => {
    const { table, repository } = setup();
    const action = { pendingActionId: 'p1', conversationId: 'b', messageId: 'm1-2', familyId: 'f', actor: { memberId: 'guilherme', displayName: 'Guilherme', role: 'admin' }, steps: [{ tool: 't', command: { service: 's', name: 'C', body: {} }, line: 'l', level: 'simple' }], expiresAt: at(5), state: 'pending' } as const;
    await repository.startTurn('g', turn('b', 1, 0));
    await repository.finishTurn('g', 'b', answer('m1-2', 'complete'), { updatedAt: at(1), pendingAction: action });
    expect((await repository.find('g', 'b'))?.pendingActionId).toBe('p1');
    expect(await repository.findAction('g', 'p1')).toEqual(action);
    expect(await repository.findAction('m', 'p1')).toBeUndefined();

    const confirmed = { ...action, state: 'confirmed' } as const;
    expect(await repository.decideAction('g', confirmed, answer('m1-2', 'complete'))).toBe(true);
    expect(await repository.decideAction('g', { ...action, state: 'cancelled' }, answer('m1-2', 'complete'))).toBe(false);
    await repository.finishAction('g', { ...action, state: 'done' }, answer('m1-2', 'complete'));
    await repository.finishAction('g', { ...action, state: 'failed' }, answer('m1-2', 'complete'));
    expect(await repository.findAction('g', 'p1')).toMatchObject({ state: 'done' });

    await repository.startTurn('g', turn('b', 2, 2));
    await repository.finishTurn('g', 'b', answer('m2-2', 'complete'), { updatedAt: at(2), pendingAction: { ...action, pendingActionId: 'p2', messageId: 'm2-2' } });
    await repository.startTurn('g', turn('b', 3, 3));
    expect((await repository.find('g', 'b'))?.pendingActionId).toBeUndefined();
    expect(await repository.decideAction('g', { ...confirmed, pendingActionId: 'p2', messageId: 'm2-2' }, answer('m2-2', 'complete'))).toBe(false);

    // Deleted while the command was going out: the message does not come back.
    await repository.delete('g', 'b');
    await repository.finishAction('g', { ...confirmed, pendingActionId: 'p2' }, answer('m2-2', 'complete'));
    expect(table.items.filter((item) => item.PK === 'USER#g#CONV#b')).toEqual([]);
    // Nor do the actions of it, which carry names of people. Those of other conversations stay.
    expect(await repository.findAction('g', 'p2')).toBeUndefined();
  });

  it('waits again for a proposal that was not saved, unless the conversation went on', async () => {
    const { repository } = setup();
    const action = { pendingActionId: 'p1', conversationId: 'b', messageId: 'm1-2', familyId: 'f', actor: { memberId: 'guilherme', displayName: 'Guilherme', role: 'admin' }, steps: [], expiresAt: at(5), state: 'pending' } as const;
    await repository.startTurn('g', turn('b', 1, 0));
    await repository.finishTurn('g', 'b', answer('m1-2', 'complete'), { updatedAt: at(1), pendingAction: action });
    const confirmed = { ...action, state: 'confirmed' } as const;
    expect(await repository.decideAction('g', confirmed, answer('m1-2', 'complete'))).toBe(true);
    await repository.finishAction('g', action, answer('m1-2', 'complete'), at(1));
    expect((await repository.find('g', 'b'))?.pendingActionId).toBe('p1');

    expect(await repository.decideAction('g', confirmed, answer('m1-2', 'complete'))).toBe(true);
    await repository.startTurn('g', turn('b', 2, 2));
    await repository.finishAction('g', action, answer('m1-2', 'complete'), at(1));
    expect((await repository.find('g', 'b'))?.pendingActionId).toBeUndefined();
    expect(await repository.findAction('g', 'p1')).toMatchObject({ state: 'pending' });
  });

  it('marks as undone only the card of that action', async () => {
    const { table, repository } = setup();
    const card = (actionId: string) => ({ type: 'result_card', domain: 'health', title: actionId, actionId, undo: { state: 'available' } }) as const;
    await repository.startTurn('g', turn('b', 1, 0));
    await repository.finishTurn('g', 'b', { ...answer('m1-2', 'complete'), parts: [{ type: 'text', text: 'Pronto.' }, card('a1'), card('a2')] }, { updatedAt: at(1) });
    await repository.markUndone('g', 'b', 'a2');
    expect((await repository.find('g', 'b'))?.messages.at(-1)?.parts).toEqual([{ type: 'text', text: 'Pronto.' }, card('a1'), { ...card('a2'), undo: { state: 'done' } }]);
    const before = structuredClone(table.items);
    await repository.markUndone('g', 'b', 'unknown');
    await repository.markUndone('m', 'b', 'a1');
    expect(table.items).toEqual(before);
  });

  it('keeps what the phone told about its action, and only about that one (RN-IA-TREINO-007)', async () => {
    const { table, repository } = setup();
    const action = (name: string) => ({ type: 'session_action', sessionId: 's1', sessionRevision: 7, action: name, titleKey: 'assistant.workout.setLogged', state: 'proposed' }) as const;
    await repository.startTurn('g', turn('b', 1, 0));
    await repository.finishTurn('g', 'b', { ...answer('m1-2', 'complete'), parts: [{ type: 'text', text: 'Pronto.' }, action('log_set'), action('finish')] }, { updatedAt: at(1) });
    const report = { conversationId: 'b', messageId: 'm1-2', action: 'log_set', state: 'stale' } as const;
    await repository.reportAction('g', report);
    expect((await repository.find('g', 'b'))?.messages.at(-1)?.parts).toEqual([{ type: 'text', text: 'Pronto.' }, { ...action('log_set'), state: 'stale' }, action('finish')]);
    const before = structuredClone(table.items);
    for (const other of [report, { ...report, action: 'discard' }, { ...report, messageId: 'gone' }, { ...report, conversationId: 'gone' }] as const) await repository.reportAction('g', other);
    await repository.reportAction('m', report);
    expect(table.items).toEqual(before);
  });

  it('deletes the actions of the conversation and keeps those of the others', async () => {
    const { table, repository } = setup();
    const stored = (id: string, conversationId: string, PK = 'USER#g') => ({ PK, SK: `ACTION#${id}`, pendingActionId: id, conversationId });
    table.items.push(stored('p-b', 'b'), stored('p-a', 'a'), stored('p-m', 'b', 'USER#m'));
    await repository.delete('g', 'b');
    expect(table.items.filter((item) => item.SK.startsWith('ACTION#')).map((item) => item.SK)).toEqual(['ACTION#p-a', 'ACTION#p-m']);
  });

  it('counts requests and cost', async () => {
    const usage = new DynamoUsageRepository(setup().table, 'agente');
    const now = new Date(at(0));
    const quota = { perMinute: 2, perDay: 3 };
    expect([await usage.takeRequest('g', now, quota), await usage.takeRequest('g', now, quota), await usage.takeRequest('g', now, quota)]).toEqual([true, true, false]);
    expect(await usage.takeRequest('m', now, quota)).toBe(true);
    const nextMinute = new Date(at(1));
    expect([await usage.takeRequest('g', nextMinute, quota), await usage.takeRequest('g', nextMinute, quota)]).toEqual([true, false]);

    expect(await usage.familyCost('f', '2026-12')).toBe(0);
    const family = { familyId: 'f', familyName: 'F' };
    await usage.addFamilyUse(family, now, { microUsd: 100 });
    await usage.addFamilyUse(family, now, { microUsd: 50 });
    expect(await usage.familyCost('f', '2026-12')).toBe(150);
    expect(await usage.familyCost('f', '2027-01')).toBe(0);
  });

  it('keeps the rating in the message, and the conversation sent to the team only while it is wanted', async () => {
    const { table, repository } = setup();
    const at = { conversationId: 'b', messageId: '059' };
    const shared = { ...at, messages: [], expiresAt: '2027-01-07T00:00:00.000Z' };
    const copies = () => table.items.filter(({ SK }) => SK.startsWith('SHARED#'));
    await repository.rate('g', { ...at, rating: 'not_helped', shared });
    expect((await repository.find('g', 'b', 1))?.messages[0]?.rating).toBe('not_helped');
    expect(copies()).toMatchObject([{ PK: 'USER#g', SK: 'SHARED#059', conversationId: 'b', ttl: 1_799_280_000 }]);
    await repository.rate('g', at);
    expect((await repository.find('g', 'b', 1))?.messages[0]).not.toHaveProperty('rating');
    expect(copies()).toEqual([]);

    // Not in the conversation of someone else, and gone with the conversation.
    await repository.rate('m', { ...at, rating: 'helped', shared });
    expect(copies()).toEqual([]);
    await repository.rate('g', { ...at, rating: 'not_helped', shared });
    await repository.delete('g', 'b');
    expect(copies()).toEqual([]);
  });

  it('keeps the rating given while an action is being made', async () => {
    const { repository } = setup();
    const at = '2026-12-08T13:00:00.000Z';
    const action = { pendingActionId: 'p', conversationId: 'b', messageId: '101', familyId: 'f', actor: { memberId: 'x', displayName: 'X', role: 'admin' as const }, steps: [], expiresAt: at, state: 'pending' as const };
    const answer: Message = { messageId: '101', role: 'assistant', createdAt: at, state: 'streaming', parts: [] };
    await repository.startTurn('g', { conversationId: 'b', clientMessageId: 'x', messages: [{ ...answer, messageId: '100', role: 'user', state: 'complete' }, answer], now: at, retainedAfter: updatedAfter, busyUntil: '2026-12-08T13:01:00.000Z' });
    const shown: Message = { ...answer, state: 'complete' };
    await repository.finishTurn('g', 'b', shown, { preview: '', updatedAt: at, pendingAction: action } as never);
    const last = async () => (await repository.find('g', 'b', 1))?.messages[0];
    expect(await repository.decideAction('g', { ...action, state: 'confirmed' }, { ...shown, executingUntil: at })).toBe(true);
    expect(await last()).toMatchObject({ executingUntil: at });
    await repository.rate('g', { conversationId: 'b', messageId: '101', rating: 'helped' });
    await repository.finishAction('g', { ...action, state: 'done' }, { ...shown, parts: [{ type: 'text', text: 'feito' }] });
    expect(await last()).toEqual({ ...shown, rating: 'helped', parts: [{ type: 'text', text: 'feito' }] });
  });

  it('keeps which button was touched', async () => {
    const { repository } = setup();
    const choice = { choiceId: 'c1', optionId: 'food-1' };
    const at = '2026-12-08T13:00:00.000Z';
    const sent = (messageId: string, role: Message['role']): Message => ({ messageId, role, createdAt: at, state: 'complete', parts: [], ...(role === 'user' ? { choice } : {}) });
    await repository.startTurn('g', { conversationId: 'b', clientMessageId: 'x', messages: [sent('100', 'user'), sent('101', 'assistant')], now: at, retainedAfter: updatedAfter, busyUntil: at });
    expect((await repository.find('g', 'b', 2))?.messages.map((each) => each.choice)).toEqual([choice, undefined]);
  });
});
