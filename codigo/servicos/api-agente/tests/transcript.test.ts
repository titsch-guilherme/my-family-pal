import { describe, expect, it } from 'vitest';
import type { Message, MessagePart } from '../src/domain/conversation.ts';
import { EARLIER_FOR_MODEL, HISTORY_FOR_MODEL, transcriptOf } from '../src/domain/transcript.ts';

const message = (index: number, role: Message['role'], ...parts: readonly MessagePart[]): Message => ({
  messageId: `m-${index}`,
  role,
  createdAt: '2026-12-08T12:00:00.000Z',
  state: 'complete',
  parts,
});
const text = (value: string): MessagePart => ({ type: 'text', text: value });
/** `turns` requests, each one with its answer. */
const talk = (turns: number, answer = (turn: number): MessagePart => text(`resposta ${turn}`), request = (turn: number) => `pedido ${turn}`): Message[] =>
  Array.from({ length: turns }, (_, turn) => [message(turn * 2, 'user', text(request(turn))), message(turn * 2 + 1, 'assistant', answer(turn))]).flat();
const digestIn = (entry: { readonly text: string } | undefined): unknown => JSON.parse(/^\[earlier (.*)\]$/m.exec(entry?.text ?? '')?.[1] ?? 'null');

describe('the conversation as the model gets it (RNF-AGENTE-CUSTOS-002)', () => {
  it('goes whole while it is short', () => {
    const entries = transcriptOf(talk(HISTORY_FOR_MODEL / 2));
    expect(entries).toHaveLength(HISTORY_FOR_MODEL);
    expect(entries[0]).toEqual({ role: 'user', text: 'pedido 0' });
  });

  it('sums up what came before the last 20 messages: what was asked and what was done, never what the assistant said', () => {
    const done = (turn: number): MessagePart =>
      turn === 1 ? { type: 'result_card', title: 'Peso', meta: '71,4 kg' } : turn === 2 ? { type: 'result_card', title: 'Água', undo: { state: 'done' } } : text(`resposta ${turn}`);
    const entries = transcriptOf(talk(13, done));
    expect(entries).toHaveLength(HISTORY_FOR_MODEL);
    expect(digestIn(entries[0])).toEqual([{ asked: 'pedido 0' }, { asked: 'pedido 1' }, { done: 'Peso: 71,4 kg' }, { asked: 'pedido 2' }]);
    expect(entries[0]?.text).toMatch(/\n\npedido 3$/);
  });

  it('keeps out what the content filter refused, and cuts what is long', () => {
    const [first, ...rest] = talk(12, undefined, (turn) => (turn === 1 ? 'x '.repeat(500) : `pedido ${turn}`));
    const digest = digestIn(transcriptOf([{ ...first, filtered: true } as Message, ...rest])[0]) as ReadonlyArray<{ asked: string }>;
    expect(digest).toHaveLength(1);
    expect([...(digest[0]?.asked ?? '')]).toHaveLength(160);
    expect(digest[0]?.asked.endsWith('…')).toBe(true);
  });

  it('has a limit: the oldest go first', () => {
    const turns = (HISTORY_FOR_MODEL + EARLIER_FOR_MODEL) / 2;
    const [entry] = transcriptOf(talk(turns, undefined, (turn) => `${turn} ${'a'.repeat(140)}`));
    const digest = digestIn(entry) as ReadonlyArray<{ asked: string }>;
    expect(JSON.stringify(digest).length).toBeLessThanOrEqual(2_502);
    expect(digest.at(-1)?.asked).toMatch(/^29 /);
    expect(digest.length).toBeLessThan(EARLIER_FOR_MODEL / 2);
  });
});
