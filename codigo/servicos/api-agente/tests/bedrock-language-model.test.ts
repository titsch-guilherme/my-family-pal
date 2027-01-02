import type { ConverseStreamCommandInput, ConverseStreamOutput } from '@aws-sdk/client-bedrock-runtime';
import { describe, expect, it } from 'vitest';
import { BedrockLanguageModel, type BedrockConfig } from '../src/adapters/outbound/llm/bedrock-language-model.ts';
import type { ModelEvent, ModelRequest } from '../src/ports/language-model.ts';

const request: ModelRequest = {
  instructions: 'rules',
  context: 'who',
  tools: [{ name: 'get_family', description: 'd', inputSchema: { type: 'object' } }],
  messages: [
    { role: 'user', text: 'oi' },
    { role: 'assistant', blocks: [{ type: 'opaque', value: { reasoningText: { text: '', signature: 's' } } }, { type: 'tool_call', id: 'c1', name: 'get_family', input: {} }] },
    { role: 'tools', answers: [{ callId: 'c1', failed: true, content: '{}' }], note: 'em português' },
  ],
  maxOutputTokens: 500,
};
const metadata = { metadata: { usage: { inputTokens: 5, outputTokens: 6, totalTokens: 11, cacheReadInputTokens: 7, cacheWriteInputTokens: 8 }, metrics: { latencyMs: 1 } } };

const run = async (events: object[] | Error, config: Partial<BedrockConfig> = {}, asked: ModelRequest = request) => {
  let input: ConverseStreamCommandInput | undefined;
  const model = new BedrockLanguageModel(
    {
      send: (command) => {
        input = command.input;
        return events instanceof Error
          ? Promise.reject(events)
          : Promise.resolve({ stream: (async function* () { yield* events as ConverseStreamOutput[]; })() });
      },
    },
    { modelId: 'us.model', guardrail: undefined, fields: undefined, ...config },
  );
  const received: ModelEvent[] = [];
  for await (const event of model.stream(asked, new AbortController().signal)) received.push(event);
  return { input, received };
};

describe('BedrockLanguageModel', () => {
  it('sends the conversation, with the stable part first and marked for the cache', async () => {
    const { input } = await run([metadata], { guardrail: { id: 'g', version: '2' }, fields: { thinking: { type: 'disabled' } } });
    expect(input).toEqual({
      modelId: 'us.model',
      system: [{ text: 'rules' }, { cachePoint: { type: 'default' } }, { text: 'who' }],
      toolConfig: { tools: [{ toolSpec: { name: 'get_family', description: 'd', inputSchema: { json: { type: 'object' } } } }, { cachePoint: { type: 'default' } }] },
      messages: [
        { role: 'user', content: [{ guardContent: { text: { text: 'oi' } } }] },
        { role: 'assistant', content: [{ reasoningContent: { reasoningText: { text: '', signature: 's' } } }, { toolUse: { toolUseId: 'c1', name: 'get_family', input: {} } }] },
        { role: 'user', content: [{ toolResult: { toolUseId: 'c1', status: 'error', content: [{ text: '{}' }] } }, { text: 'em português' }] },
      ],
      inferenceConfig: { maxTokens: 500 },
      guardrailConfig: { guardrailIdentifier: 'g', guardrailVersion: '2', streamProcessingMode: 'sync' },
      additionalModelRequestFields: { thinking: { type: 'disabled' } },
    });
  });

  it('has to use the tool it is told to (DIV-2818)', async () => {
    const { input } = await run([metadata], {}, { ...request, mustUse: 'get_family' });
    expect(input?.toolConfig?.toolChoice).toEqual({ tool: { name: 'get_family' } });
    expect((await run([metadata], {}, { ...request, mustUse: '*' })).input?.toolConfig?.toolChoice).toEqual({ any: {} });
  });

  it('filters only the request of now, not the ones before it', async () => {
    const messages: ModelRequest['messages'] = [
      { role: 'user', text: 'antes' },
      { role: 'assistant', blocks: [{ type: 'text', text: 'sim' }] },
      { role: 'user', text: 'agora' },
    ];
    const contents = async (guardrail: BedrockConfig['guardrail']) => (await run([metadata], { guardrail }, { ...request, messages })).input?.messages?.map(({ content }) => content);
    expect(await contents({ id: 'g', version: '2' })).toEqual([[{ text: 'antes' }], [{ text: 'sim' }], [{ guardContent: { text: { text: 'agora' } } }]]);
    expect(await contents(undefined)).toEqual([[{ text: 'antes' }], [{ text: 'sim' }], [{ text: 'agora' }]]);
  });

  it('sends the photo before the text, through the filter too', async () => {
    const photo = { format: 'jpeg' as const, bytes: Uint8Array.from([1]) };
    const image = { format: 'jpeg', source: { bytes: photo.bytes } };
    const content = async (guardrail: BedrockConfig['guardrail']) =>
      (await run([metadata], { guardrail }, { ...request, messages: [{ role: 'user', text: 'veja', photo }] })).input?.messages?.[0]?.content;
    expect(await content({ id: 'g', version: '2' })).toEqual([{ guardContent: { image } }, { guardContent: { text: { text: 'veja' } } }]);
    expect(await content(undefined)).toEqual([{ image }, { text: 'veja' }]);
  });

  it('puts text, reasoning and calls together from the pieces', async () => {
    const { received } = await run([
      { messageStart: { role: 'assistant' } },
      { contentBlockDelta: { contentBlockIndex: 0, delta: { reasoningContent: { text: 'hm' } } } },
      { contentBlockDelta: { contentBlockIndex: 0, delta: { reasoningContent: { signature: 'sig' } } } },
      { contentBlockDelta: { contentBlockIndex: 1, delta: { text: 'Vou ' } } },
      { contentBlockDelta: { contentBlockIndex: 1, delta: { text: 'ver.' } } },
      { contentBlockStart: { contentBlockIndex: 2, start: { toolUse: { toolUseId: 'c2', name: 'get_recipe' } } } },
      { contentBlockDelta: { contentBlockIndex: 2, delta: { toolUse: { input: '{"recipeId":' } } } },
      { contentBlockDelta: { contentBlockIndex: 2, delta: { toolUse: { input: '"r1"}' } } } },
      { messageStop: { stopReason: 'tool_use' } },
      metadata,
    ]);
    expect(received).toEqual([
      { type: 'text', delta: 'Vou ' },
      { type: 'text', delta: 'ver.' },
      { type: 'tool', name: 'get_recipe' },
      {
        type: 'end',
        stop: 'tools',
        blocks: [
          { type: 'opaque', value: { reasoningText: { text: 'hm', signature: 'sig' } } },
          { type: 'text', text: 'Vou ver.' },
          { type: 'tool_call', id: 'c2', name: 'get_recipe', input: { recipeId: 'r1' } },
        ],
        usage: { input: 5, output: 6, cacheRead: 7, cacheWrite: 8 },
      },
    ]);
  });

  it.each([
    ['end_turn', 'end'],
    ['max_tokens', 'max_tokens'],
    ['guardrail_intervened', 'filtered'],
    ['something_new', 'invalid'],
  ])('%s ends as %s', async (stopReason, stop) => {
    expect((await run([{ messageStop: { stopReason } }, metadata])).received).toMatchObject([{ type: 'end', stop }]);
  });

  it('does not send a blank text back', async () => {
    const { received } = await run([
      { contentBlockDelta: { contentBlockIndex: 0, delta: { text: '\n\n' } } },
      { contentBlockStart: { contentBlockIndex: 1, start: { toolUse: { toolUseId: 'c', name: 'get_family' } } } },
      { messageStop: { stopReason: 'tool_use' } },
      metadata,
    ]);
    expect(received.at(-1)).toMatchObject({ blocks: [{ type: 'tool_call', id: 'c' }] });
  });

  it('a call whose arguments were cut does not go on', async () => {
    const cut = [
      { contentBlockStart: { contentBlockIndex: 0, start: { toolUse: { toolUseId: 'c', name: 'get_family' } } } },
      { contentBlockDelta: { contentBlockIndex: 0, delta: { toolUse: { input: '{"a"' } } } },
      { messageStop: { stopReason: 'tool_use' } },
      metadata,
    ];
    expect((await run(cut)).received).toMatchObject([{ type: 'tool' }, { stop: 'invalid', blocks: [] }]);
  });

  const serviceError = (name: string, status: number) => Object.assign(new Error('text'), { name, $fault: 'client', $metadata: { httpStatusCode: status } });
  it.each([
    ['throttled', serviceError('ThrottlingException', 429), true],
    ['no permission', serviceError('AccessDeniedException', 403), false],
    ['refused input', serviceError('ValidationException', 400), false],
    ['network', Object.assign(new Error('socket'), { name: 'Error' }), true],
    ['cut before the count', [{ contentBlockDelta: { contentBlockIndex: 0, delta: { text: 'Oi' } } }], true],
    ['failure in the middle', [{ modelStreamErrorException: serviceError('ModelStreamErrorException', 424) }], true],
  ])('%s: a failure that says whether to try again', async (_name, events, temporary) => {
    await expect(run(events)).rejects.toMatchObject({ name: 'ModelError', temporary });
  });
});
