import { describe, expect, it } from 'vitest';
import { KEY, NOW, as, conversation, makeApp, message } from '../helpers.ts';

const TEXT = 'Quanto a Lia pesa?';

const rated = async () => {
  const lines: string[] = [];
  const made = await makeApp({}, { write: (line) => void lines.push(line) });
  made.conversations.put('guilherme', conversation('conv-1', NOW.toISOString(), [message('m1', [{ type: 'text', text: TEXT }], 'user'), message('m2', [{ type: 'text', text: 'Não sei.' }]), { ...message('m3', []), state: 'failed' }]));
  const rate = async (payload: object, user = 'guilherme') =>
    (await made.app.inject({ method: 'POST', url: '/agent/v1/commands/RateAssistantMessage', headers: { ...as(user), 'idempotency-key': KEY }, payload: { conversationId: 'conv-1', messageId: 'm2', ...payload } })).statusCode;
  const shown = async () => (await made.app.inject({ url: '/agent/v1/queries/GetConversation?conversationId=conv-1', headers: as('guilherme') })).json().messages[1].rating;
  const reported = () => lines.map((line) => JSON.parse(line) as Record<string, unknown>).filter(({ event }) => event === 'answer.rated');
  return { ...made, rate, shown, reported, log: () => lines.join('') };
};

describe('RF-IA-CONVERSA-017 Avaliar a resposta', () => {
  it('[RF-IA-CONVERSA-017] C03 Sem enviar a conversa', async () => {
    const chat = await rated();
    expect(await chat.rate({ rating: 'not_helped', reason: 'wrong_information' })).toBe(200);
    expect(await chat.shown()).toBe('not_helped');
    expect(chat.reported()).toMatchObject([{ message_id: 'm2', rating: 'not_helped', reason: 'wrong_information', shared: false }]);
    expect(chat.conversations.shared.size).toBe(0);
    expect(chat.log()).not.toContain(TEXT);
  });

  it('keeps a copy for 30 days when the person sends the conversation, and never in the log', async () => {
    const chat = await rated();
    await chat.rate({ rating: 'not_helped', reason: 'other', shareConversation: true });
    expect([...chat.conversations.shared.values()]).toEqual([
      expect.objectContaining({ conversationId: 'conv-1', messageId: 'm2', reason: 'other', expiresAt: '2027-01-07T13:30:00.000Z', messages: [expect.objectContaining({ role: 'user' }), expect.objectContaining({ role: 'assistant' })] }),
    ]);
    expect(chat.log()).not.toContain(TEXT);
    // Changing it without the box takes the copy back.
    await chat.rate({ rating: 'not_helped', reason: 'other' });
    expect(chat.conversations.shared.size).toBe(0);
  });

  it('[RF-IA-CONVERSA-017] C04 Trocar ou retirar', async () => {
    const chat = await rated();
    await chat.rate({ rating: 'helped' });
    await chat.rate({ rating: 'not_helped' });
    expect(await chat.shown()).toBe('not_helped');
    await chat.rate({});
    expect(await chat.shown()).toBeUndefined();
    expect(chat.reported().map(({ rating }) => rating)).toEqual(['helped', 'not_helped', 'withdrawn']);
  });

  it('only of a finished answer, of the owner, and with a reason only when it did not help', async () => {
    const chat = await rated();
    expect(await chat.rate({ rating: 'helped', messageId: 'm1' })).toBe(409);
    expect(await chat.rate({ rating: 'helped', messageId: 'm3' })).toBe(409);
    expect(await chat.rate({ rating: 'helped' }, 'marina')).toBe(404);
    expect(await chat.rate({ rating: 'helped', reason: 'other' })).toBe(400);
    expect(await chat.rate({ rating: 'helped', shareConversation: true })).toBe(400);
    expect(await chat.rate({ rating: 'helped', shareConversation: false })).toBe(200);
  });
});
