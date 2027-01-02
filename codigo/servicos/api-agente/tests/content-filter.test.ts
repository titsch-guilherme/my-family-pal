import type { ApplyGuardrailCommandInput, GuardrailAssessment } from '@aws-sdk/client-bedrock-runtime';
import { describe, expect, it } from 'vitest';
import { FilteredLanguageModel } from '../src/adapters/outbound/llm/content-filter.ts';
import type { LanguageModel, ModelEvent, ModelMessage } from '../src/ports/language-model.ts';

const usage = { input: 5, output: 6, cacheRead: 0, cacheWrite: 0 };
const user: ModelMessage = { role: 'user', text: 'agora' };
const words = (length: number) => 'abcd '.repeat(length / 5);

/** What the filter says when it blocks: `LOW` was only noticed, and the word lists carry text that must not leave. */
const ASSESSMENTS = [
  {
    contentPolicy: {
      filters: [
        { type: 'VIOLENCE' as const, confidence: 'MEDIUM' as const, action: 'BLOCKED' as const },
        { type: 'HATE' as const, confidence: 'LOW' as const, action: 'NONE' as const },
      ],
    },
    wordPolicy: { customWords: [{ match: 'mau', action: 'BLOCKED' as const }], managedWordLists: [] },
  },
  { contentPolicy: { filters: [{ type: 'VIOLENCE' as const, confidence: 'MEDIUM' as const, action: 'BLOCKED' as const }] } },
];

/** `refuses` receives each text that the filter reads. */
const run = async (deltas: string[], refuses: (text: string) => boolean = () => false, messages: ModelMessage[] = [{ role: 'user', text: 'antes' }, { role: 'assistant', blocks: [] }, user], assessments: GuardrailAssessment[] = ASSESSMENTS, tool?: string) => {
  const read: ApplyGuardrailCommandInput[] = [];
  let modelCalls = 0;
  const model: LanguageModel = {
    modelId: 'claude-model',
    async *stream() {
      modelCalls += 1;
      for (const delta of deltas) yield { type: 'text', delta };
      if (tool) yield { type: 'tool', name: tool };
      yield { type: 'end', stop: 'end', blocks: [{ type: 'text', text: deltas.join('') }], usage };
    },
  };
  const client = {
    send: ({ input }: { input: ApplyGuardrailCommandInput }) => {
      read.push(input);
      const text = (input.content ?? []).map((block) => block.text?.text ?? '').join('');
      return Promise.resolve(refuses(text) ? { action: 'GUARDRAIL_INTERVENED' as const, assessments } : { action: 'NONE' as const, assessments: [] });
    },
  };
  const received: ModelEvent[] = [];
  for await (const event of new FilteredLanguageModel(model, client, { id: 'g', version: '2' }).stream({ instructions: '', context: '', tools: [], messages, maxOutputTokens: 1 }, new AbortController().signal)) received.push(event);
  return { read, received, modelCalls, texts: received.flatMap((event) => (event.type === 'text' ? [event.delta] : [])) };
};

describe('FilteredLanguageModel (RNF-AGENTE-SEG-015)', () => {
  it('reads only the request of now, with its photo, and then the answer', async () => {
    const photo = { format: 'png' as const, bytes: Uint8Array.from([1]) };
    const { read, received } = await run(['Oi', '!'], undefined, [{ role: 'user', text: 'antes' }, { role: 'assistant', blocks: [] }, { ...user, photo } as ModelMessage]);
    expect(read).toEqual([
      { guardrailIdentifier: 'g', guardrailVersion: '2', source: 'INPUT', content: [{ image: { format: 'png', source: { bytes: photo.bytes } } }, { text: { text: 'agora', qualifiers: ['guard_content'] } }] },
      { guardrailIdentifier: 'g', guardrailVersion: '2', source: 'OUTPUT', content: [{ text: { text: 'Oi!' } }] },
    ]);
    expect(received).toEqual([{ type: 'text', delta: 'Oi!' }, { type: 'end', stop: 'end', blocks: [{ type: 'text', text: 'Oi!' }], usage }]);
  });

  it('what comes before a tool is read by the filter when the tool starts, and only once', async () => {
    const { read, received } = await run(['Vou montar.'], undefined, undefined, undefined, 'propose_recipe');
    expect(received.map(({ type }) => type)).toEqual(['text', 'tool', 'end']);
    expect(read.map(({ source }) => source)).toEqual(['INPUT', 'OUTPUT']);
    const refused = await run(['Vou montar.'], (text) => text === 'Vou montar.', undefined, undefined, 'propose_recipe');
    expect(refused.received).toMatchObject([{ type: 'end', stop: 'filtered' }]);
  });

  it('a refused request does not reach the model', async () => {
    const { received, modelCalls } = await run(['Oi'], (text) => text === 'agora');
    expect(received).toEqual([{ type: 'end', stop: 'filtered', blocks: [], usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, filter: { source: 'input', found: ['violence:medium'] } }]);
    expect(modelCalls).toBe(0);
  });

  it('does not read the request again after a tool answers', async () => {
    const { read } = await run(['Oi'], undefined, [user, { role: 'assistant', blocks: [] }, { role: 'tools', answers: [] }]);
    expect(read.map(({ source }) => source)).toEqual(['OUTPUT']);
  });

  it('a long answer comes in pieces, the first one short, with nothing lost and no word broken', async () => {
    const answer = words(2_500);
    const { texts } = await run(answer.match(/.{1,7}/g) ?? []);
    expect(texts.map(({ length }) => length)).toEqual([200, 1_000, 1_000, 300]);
    expect(texts.join('')).toBe(answer);
    expect(texts.every((text) => text.endsWith(' '))).toBe(true);
  });

  it('nothing after a refused piece reaches the person, and what it used still counts', async () => {
    const { texts, received, read } = await run([words(200), 'mau '.repeat(250), words(1_000)], (text) => text.includes('mau'));
    expect(texts).toEqual([words(200)]);
    expect(received.at(-1)).toEqual({ type: 'end', stop: 'filtered', blocks: [], usage, filter: { source: 'output', found: ['violence:medium'] } });
    expect(read).toHaveLength(3);
  });

  it('refuses also when the filter does not say why', async () => {
    const { texts, received } = await run(['Oi'], (text) => text === 'Oi', undefined, []);
    expect(texts).toEqual([]);
    expect(received).toEqual([{ type: 'end', stop: 'filtered', blocks: [], usage, filter: { source: 'output', found: [] } }]);
  });

  it('a filter that does not answer lets nothing pass', async () => {
    const fails = () => {
      throw new Error('Error 002');
    };
    await expect(run(['Oi'], fails)).rejects.toMatchObject({ name: 'ModelError', temporary: false });
  });

  it.each([
    ['in the request', 'agora', 0],
    ['in the first piece', 'abcd', 205],
    ['in a later piece', 'mau', 1_005],
  ])('a filter that fails %s says how much of the answer nobody received', async (_name, failsAt, withheld) => {
    const fails = (text: string) => {
      if (text.includes(failsAt)) throw new Error('Error 002');
      return false;
    };
    const deltas = failsAt === 'mau' ? [words(200), 'mau  '.repeat(201)] : [words(205)];
    await expect(run(deltas, fails)).rejects.toMatchObject({ name: 'ModelError', temporary: false, withheld });
  });
});
