// Rules of the conversation and of one talk, without a screen or a network (RF-IA-CONVERSA-011 to -013).
import { describe, expect, it, vi } from 'vitest';
import { createTalk } from '../src/application/talk.ts';
import { ConversationGoneError, type AssistantGateway } from '../src/domain/assistant-gateway.ts';
import { asked, cut, EMPTY_CONVERSATION, readAgain, received, requestOf, THINKING, type AnswerEvent, type Conversation, type NoticePart } from '../src/domain/conversation.ts';

const RATE: NoticePart = { type: 'notice', kind: 'limit', messageKey: 'assistant.error.rate' };
const STARTED: AnswerEvent = { type: 'message.started', conversationId: 'c1', messageId: 'a1' };
const delta = (partIndex: number, text: string): AnswerEvent => ({ type: 'text.delta', messageId: 'a1', partIndex, delta: text });
const apply = (start: Conversation, ...events: readonly AnswerEvent[]) => events.reduce(received, start);
const question = asked(EMPTY_CONVERSATION, { clientMessageId: 'q1', text: 'oi' });

describe('conversation', () => {
  it('goes from thinking to the text, part by part, and ends', () => {
    expect(question.activity).toBe(THINKING);
    const reading = apply(question, STARTED, { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.reading' });
    expect(reading.activity).toBe('assistant.status.reading');
    const text = apply(reading, delta(0, 'Vocês '), delta(0, 'têm 3.'), delta(2, 'Fim.'));
    expect(text.activity).toBeUndefined();
    expect(text.messages.at(-1)?.parts).toEqual([{ type: 'text', text: 'Vocês têm 3.' }, { type: 'unknown' }, { type: 'text', text: 'Fim.' }]);
    expect(apply(text, { type: 'message.completed', messageId: 'a1', state: 'complete' }).messages.at(-1)?.state).toBe('complete');
  });

  it('keeps a failure in the answer that had begun', () => {
    const failed = apply(question, STARTED, delta(0, 'Vou'), { type: 'message.failed', messageId: 'a1', notice: RATE });
    expect(failed.messages).toHaveLength(2);
    expect(failed.messages[1]).toMatchObject({ state: 'failed', parts: [{ type: 'text', text: 'Vou' }, RATE] });
    expect(failed.messages[1]?.refuses).toBeUndefined();
  });

  it('puts the same request in the place of an attempt that did nothing, and only then', () => {
    const failed = apply(question, STARTED, delta(0, 'Vou'), { type: 'message.failed', messageId: 'a1', notice: RATE });
    const ids = (conversation: Conversation) => conversation.messages.map((message) => message.messageId);
    expect(ids(asked(failed, { clientMessageId: 'q2', text: 'oi' }))).toEqual(['q2']);
    expect(ids(asked(failed, { clientMessageId: 'q2', text: 'e amanhã?' }))).toEqual(['q1', 'a1', 'q2']);
    const card: AnswerEvent = { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'result_card', actionId: 'x', domain: 'health', title: 'Peso' } };
    const partly = apply(question, STARTED, card, { type: 'message.failed', messageId: 'a1', notice: RATE });
    expect(ids(asked(partly, { clientMessageId: 'q2', text: 'oi' }))).toEqual(['q1', 'a1', 'q2']);
  });

  it.each<NoticePart>([
    { type: 'notice', kind: 'attempts', messageKey: 'assistant.attempts.title', retry: true },
    { type: 'notice', kind: 'unavailable', messageKey: 'assistant.unavailable.title', retry: true },
  ])('after a failure that may have changed something ($kind), waits for the service to say whether the new one takes the place', (notice) => {
    const again = asked(apply(question, STARTED, { type: 'message.failed', messageId: 'a1', notice }), { clientMessageId: 'q2', text: 'oi' });
    const ids = (conversation: Conversation) => conversation.messages.map((message) => message.messageId);
    expect(ids(apply(again, STARTED))).toEqual(['q2', 'a1']);
    expect(ids(apply(again, { ...STARTED, messageId: 'a2' }))).toEqual(['q1', 'a1', 'q2', 'a2']);
  });

  it('shows a refusal that comes without a start, and replaces it when the request is sent again', () => {
    const refused = apply(question, { type: 'message.failed', messageId: 'x', notice: RATE });
    expect(refused.messages[1]).toMatchObject({ state: 'failed', parts: [RATE], refuses: 'q1' });
    expect(refused.activity).toBeUndefined();
    expect(asked(refused, { clientMessageId: 'q1', text: 'oi' }).messages.map((message) => message.messageId)).toEqual(['q1']);
  });

  it('keeps the emergency notice that comes before a refusal', () => {
    const emergency: NoticePart = { type: 'notice', kind: 'safety', messageKey: 'assistant.safety.emergency' };
    const refused = apply(question, { type: 'part.added', messageId: 'x', partIndex: 0, part: emergency }, { type: 'message.failed', messageId: 'x', notice: RATE });
    expect(refused.messages[1]).toMatchObject({ state: 'failed', parts: [emergency, RATE], refuses: 'q1' });
    expect(refused.activity).toBeUndefined();
    expect(asked(refused, { clientMessageId: 'q1', text: 'oi' }).messages.map((message) => message.messageId)).toEqual(['q1']);
  });

  it('finds the request of an answer', () => {
    const two = asked(apply(question, STARTED), { clientMessageId: 'q2', text: 'e amanhã?' });
    expect(requestOf(two, two.messages[1]!)?.messageId).toBe('q1');
  });

  it('reads again without losing what only the screen knows, until the service ends', () => {
    const refused = apply({ ...question, conversationId: 'c1' }, { type: 'message.failed', messageId: 'x', notice: RATE });
    const before: Conversation = { ...refused, outdated: true };
    const answer = { messageId: 's1', role: 'assistant', parts: [] } as const;
    expect(readAgain(before, { conversationId: 'c1', messages: [{ ...answer, state: 'streaming' }] })).toBe(before);
    const read = readAgain(before, { conversationId: 'c1', messages: [{ ...answer, state: 'complete' }] });
    expect(read.messages.map((message) => message.messageId)).toEqual(['s1', 'q1', 'x']);
    expect(read.outdated).toBeUndefined();
  });

  it('marks a cut before the first word too', () => {
    expect(cut(question).messages.at(-1)).toMatchObject({ role: 'assistant', state: 'interrupted', parts: [] });
  });
});

const gatewayWith = (send: AssistantGateway['send'], more: Partial<AssistantGateway> = {}): AssistantGateway => ({
  start: () => Promise.reject(new Error('not used')),
  conversation: () => Promise.reject(new Error('not used')),
  conversations: () => Promise.resolve([]),
  actions: () => Promise.resolve([]),
  mcpAccess: () => Promise.reject(new Error('not used')),
  acceptMcpNotice: () => Promise.reject(new Error('not used')),
  withdrawMcpNotice: () => Promise.reject(new Error('not used')),
  disconnectMcpClient: () => Promise.reject(new Error('not used')),
  allowMcpClient: () => Promise.reject(new Error('not used')),
  refuseMcpClient: () => Promise.reject(new Error('not used')),
  deleteConversation: () => Promise.resolve(),
  deleteAllConversations: () => Promise.resolve(),
  decide: () => Promise.resolve('confirmed'),
  undo: () => Promise.resolve('done'),
  rate: () => Promise.resolve(),
  stop: () => Promise.resolve(),
  invite: () => Promise.reject(new Error('not used')),
  send,
  ...more,
});
const REQUEST = { clientMessageId: 'q1', text: 'oi', locale: 'pt-BR' } as const;

describe('talk', () => {
  it('sends the ratings in the order of the touches, and goes back when one does not arrive', async () => {
    const sent: unknown[] = [];
    const first = Promise.withResolvers<void>();
    const rate = (_c: string, _m: string, feedback: object) => {
      sent.push(feedback);
      return sent.length === 1 ? first.promise : Promise.reject(new Error('offline'));
    };
    const answered: Conversation = { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [{ type: 'text', text: 'Oi.' }] }] };
    const talk = createTalk(gatewayWith(async function* () {}, { rate }), answered);
    void talk.rate('a', { rating: 'helped' });
    const second = talk.rate('a', {});
    await Promise.resolve();
    expect(talk.current().messages[0]).not.toHaveProperty('rating');
    expect(sent).toEqual([{ rating: 'helped' }]);
    first.resolve();
    await second;
    expect(sent).toEqual([{ rating: 'helped' }, {}]);
    expect(talk.current()).toMatchObject({ notRated: 'a', messages: [{ rating: 'helped' }] });
  });

  it('keeps the last rating when only the one before it does not arrive', async () => {
    const first = Promise.withResolvers<void>();
    let calls = 0;
    const rate = () => (calls++ === 0 ? first.promise : Promise.resolve());
    const answered: Conversation = { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [{ type: 'text', text: 'Oi.' }] }] };
    const talk = createTalk(gatewayWith(async function* () {}, { rate }), answered);
    void talk.rate('a', { rating: 'helped' });
    const second = talk.rate('a', { rating: 'not_helped' });
    first.reject(new Error('offline'));
    await second;
    expect(calls).toBe(2);
    expect(talk.current()).toMatchObject({ messages: [{ rating: 'not_helped' }] });
    expect(talk.current().notRated).toBeUndefined();
  });

  it('keeps the conversation of the first answer in the next request', async () => {
    const send = vi.fn(async function* (): AsyncGenerator<AnswerEvent> {
      yield STARTED;
      yield { type: 'message.completed', messageId: 'a1', state: 'complete' };
    });
    const talk = createTalk(gatewayWith(send));
    await talk.ask(REQUEST);
    await talk.ask({ ...REQUEST, clientMessageId: 'q2' });
    expect(send.mock.calls.map(([request]: unknown[]) => (request as { conversationId?: string }).conversationId)).toEqual([undefined, 'c1']);
  });

  it('is cut when the connection closes without the end of the answer', async () => {
    const talk = createTalk(
      gatewayWith(async function* () {
        yield STARTED;
        yield delta(0, 'Vocês têm');
      }),
    );
    await talk.ask(REQUEST);
    expect(talk.current()).toMatchObject({ outdated: true, messages: [{}, { state: 'interrupted', parts: [{ text: 'Vocês têm' }] }] });
  });

  it('is not sent when nothing arrives', async () => {
    const talk = createTalk(
      gatewayWith(async function* () {
        throw new TypeError('Failed to fetch');
      }),
    );
    await talk.ask(REQUEST);
    expect(talk.current().messages).toMatchObject([{ messageId: 'q1', state: 'not_sent' }]);
  });

  it('sends again in a new conversation what the service refused because the old one was deleted', async () => {
    const asked: (string | undefined)[] = [];
    const talk = createTalk(
      gatewayWith(async function* ({ conversationId }) {
        asked.push(conversationId);
        if (conversationId) throw new ConversationGoneError();
        yield { ...STARTED, conversationId: 'c2' };
        yield { type: 'message.completed', messageId: 'a1', state: 'complete' };
      }),
      { conversationId: 'c1', messages: [{ messageId: 'old', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'antes' }] }] },
    );
    await talk.ask(REQUEST);
    expect(talk.current()).toMatchObject({ messages: [{ messageId: 'q1', state: 'not_sent' }] });
    expect(talk.current().messages).toHaveLength(1);
    await talk.ask(REQUEST);
    expect(asked).toEqual(['c1', undefined]);
    expect(talk.current()).toMatchObject({ conversationId: 'c2', messages: [{ messageId: 'q1', state: 'complete' }, { messageId: 'a1' }] });
  });

  it('lets go of a request the service had taken before the person deleted the conversation', async () => {
    let lost = false;
    const talk = createTalk(
      gatewayWith(async function* () {
        // The connection falls before the first event; then the conversation is deleted on another device.
        if (lost) throw new ConversationGoneError();
        lost = true;
        throw new Error('offline');
      }),
    );
    await talk.ask(REQUEST);
    expect(talk.current().messages).toMatchObject([{ messageId: 'q1', state: 'not_sent' }]);
    await talk.ask(REQUEST);
    expect(talk.current()).toEqual({ messages: [] });
  });

  it('is empty when the conversation read again is no longer kept, and stays when it only cannot be read', async () => {
    let failure: Error = new Error('503');
    const cutThere: Conversation = { conversationId: 'c1', outdated: true, messages: [{ messageId: 'a1', role: 'assistant', state: 'interrupted', parts: [] }] };
    const talk = createTalk(gatewayWith(async function* () {}, { conversation: () => Promise.reject(failure) }), cutThere);
    await expect(talk.reload()).rejects.toThrow('503');
    expect(talk.current()).toEqual(cutThere);
    failure = new ConversationGoneError();
    await talk.reload();
    expect(talk.current()).toEqual(EMPTY_CONVERSATION);
  });

  describe('stopped before the service says which answer it is', () => {
    const slow = () => {
      let go = () => {};
      const waiting = new Promise<void>((resolve) => (go = resolve));
      const stop = vi.fn<AssistantGateway['stop']>(() => Promise.resolve());
      const talk = createTalk(
        gatewayWith(
          async function* () {
            await waiting;
            yield STARTED;
            yield delta(0, 'tarde demais');
          },
          { stop },
        ),
      );
      return { talk, stop, go };
    };

    it('stops it there as soon as it says so, and can then be read again', async () => {
      const { talk, stop, go } = slow();
      const asking = talk.ask(REQUEST);
      await talk.stop();
      expect(talk.current().messages).toMatchObject([{ messageId: 'q1' }, { state: 'interrupted', parts: [] }]);
      go();
      await asking;
      expect(stop.mock.calls).toEqual([['c1', 'a1']]);
      expect(talk.current()).toMatchObject({ conversationId: 'c1', outdated: true, messages: [{ messageId: 'q1' }, { state: 'interrupted', parts: [] }] });
    });

    it('does not bring back a conversation the person left', async () => {
      const { talk, stop, go } = slow();
      const asking = talk.ask(REQUEST);
      await talk.stop();
      talk.restart();
      go();
      await asking;
      expect(stop).toHaveBeenCalledOnce();
      expect(talk.current()).toEqual(EMPTY_CONVERSATION);
    });
  });

  it('ignores the rest of an answer after a new conversation', async () => {
    let go = () => {};
    const waiting = new Promise<void>((resolve) => (go = resolve));
    const talk = createTalk(
      gatewayWith(async function* () {
        yield STARTED;
        await waiting;
        yield delta(0, 'tarde demais');
      }),
    );
    const asking = talk.ask(REQUEST);
    await vi.waitFor(() => expect(talk.current().conversationId).toBe('c1'));
    talk.restart();
    go();
    await asking;
    expect(talk.current()).toEqual(EMPTY_CONVERSATION);
  });
});
