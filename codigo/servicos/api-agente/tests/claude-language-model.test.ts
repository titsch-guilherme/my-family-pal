import { STSServiceException } from '@aws-sdk/client-sts';
import { APIConnectionError, APIError } from '@anthropic-ai/sdk';
import type { MessageCreateParamsStreaming, RawMessageStreamEvent } from '@anthropic-ai/sdk/resources/messages';
import { describe, expect, it } from 'vitest';
import { ClaudeLanguageModel, createClaudeClient, type ClaudeConfig } from '../src/adapters/outbound/llm/claude-language-model.ts';
import type { ModelEvent, ModelRequest } from '../src/ports/language-model.ts';

const request: ModelRequest = {
  instructions: 'rules',
  context: 'who',
  tools: ['get_family', 'get_recipe'].map((name) => ({ name, description: 'd', inputSchema: { type: 'object' } })),
  messages: [
    { role: 'user', text: 'veja', photo: { format: 'jpeg', bytes: Uint8Array.from([1, 2, 3]) } },
    { role: 'assistant', blocks: [{ type: 'opaque', value: { type: 'thinking', thinking: '', signature: 's' } }, { type: 'tool_call', id: 'c1', name: 'get_family', input: {} }] },
    { role: 'tools', answers: [{ callId: 'c1', failed: true, content: '{}' }], note: 'em português' },
  ],
  maxOutputTokens: 500,
};
const start = { type: 'message_start', message: { usage: { input_tokens: 5, output_tokens: 1, cache_read_input_tokens: 7, cache_creation_input_tokens: 8 } } };
const end = (stop_reason: string) => ({ type: 'message_delta', delta: { stop_reason }, usage: { output_tokens: 6, output_tokens_details: { thinking_tokens: 2 } } });
const open = (index: number, content_block: object) => ({ type: 'content_block_start', index, content_block });
const piece = (index: number, delta: object) => ({ type: 'content_block_delta', index, delta });

const run = async (events: object[] | Error, config: Partial<ClaudeConfig> = {}, asked: ModelRequest = request) => {
  let input: MessageCreateParamsStreaming | undefined;
  const stream = async function* () {
    for (const event of events as (object | Error)[]) {
      if (event instanceof Error) throw event;
      yield event as RawMessageStreamEvent;
    }
  };
  const model = new ClaudeLanguageModel(
    {
      stream: (sent) => {
        input = sent;
        return events instanceof Error ? Promise.reject(events) : Promise.resolve(stream());
      },
    },
    { modelId: 'claude-model', fields: undefined, ...config },
  );
  const received: ModelEvent[] = [];
  for await (const event of model.stream(asked, new AbortController().signal)) received.push(event);
  return { input, received };
};

describe('ClaudeLanguageModel', () => {
  it('sends the conversation to the United States, with the stable part marked for the cache', async () => {
    const { input } = await run([start, end('end_turn')], { fields: { thinking: { type: 'disabled' } } });
    expect(input).toEqual({
      model: 'claude-model',
      max_tokens: 500,
      inference_geo: 'us',
      stream: true,
      thinking: { type: 'disabled' },
      system: [{ type: 'text', text: 'rules', cache_control: { type: 'ephemeral' } }, { type: 'text', text: 'who' }],
      tools: [
        { name: 'get_family', description: 'd', input_schema: { type: 'object' } },
        { name: 'get_recipe', description: 'd', input_schema: { type: 'object' }, cache_control: { type: 'ephemeral' } },
      ],
      messages: [
        { role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'AQID' } }, { type: 'text', text: 'veja' }] },
        { role: 'assistant', content: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'tool_use', id: 'c1', name: 'get_family', input: {} }] },
        { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'c1', is_error: true, content: '{}' }, { type: 'text', text: 'em português' }] },
      ],
    });
  });

  it('has to use the tool it is told to, and chooses freely otherwise (DIV-2818)', async () => {
    const ask = async (over: Partial<ModelRequest>) => (await run([start, end('end_turn')], {}, { ...request, ...over })).input?.tool_choice;
    expect(await ask({ mustUse: 'get_recipe' })).toEqual({ type: 'tool', name: 'get_recipe' });
    expect(await ask({ mustUse: '*' })).toEqual({ type: 'any' });
    expect(await ask({})).toBeUndefined();
  });

  it('no option of the model changes where it runs', async () => {
    expect((await run([start, end('end_turn')], { fields: { inference_geo: 'global' } })).input?.inference_geo).toBe('us');
  });

  it('puts text, reasoning and calls together from the pieces', async () => {
    const { received } = await run([
      start,
      open(0, { type: 'thinking', thinking: '', signature: '' }),
      piece(0, { type: 'thinking_delta', thinking: 'hm' }),
      piece(0, { type: 'signature_delta', signature: 'sig' }),
      open(1, { type: 'text', text: '' }),
      piece(1, { type: 'text_delta', text: 'Vou ' }),
      piece(1, { type: 'text_delta', text: 'ver.' }),
      open(2, { type: 'tool_use', id: 'c2', name: 'get_recipe', input: {} }),
      piece(2, { type: 'input_json_delta', partial_json: '{"recipeId":' }),
      piece(2, { type: 'input_json_delta', partial_json: '"r1"}' }),
      end('tool_use'),
    ]);
    expect(received).toEqual([
      { type: 'text', delta: 'Vou ' },
      { type: 'text', delta: 'ver.' },
      { type: 'tool', name: 'get_recipe' },
      {
        type: 'end',
        stop: 'tools',
        blocks: [
          { type: 'opaque', value: { type: 'thinking', thinking: 'hm', signature: 'sig' } },
          { type: 'text', text: 'Vou ver.' },
          { type: 'tool_call', id: 'c2', name: 'get_recipe', input: { recipeId: 'r1' } },
        ],
        usage: { input: 5, output: 6, cacheRead: 7, cacheWrite: 8, reasoning: 2 },
      },
    ]);
  });

  it.each([
    ['end_turn', 'end'],
    ['max_tokens', 'max_tokens'],
    ['refusal', 'filtered'],
    ['something_new', 'invalid'],
  ])('%s ends as %s', async (reason, stop) => {
    expect((await run([start, end(reason)])).received).toMatchObject([{ type: 'end', stop }]);
  });

  it('says which reason to stop it does not know', async () => {
    expect((await run([start, end('something_new')])).received).toMatchObject([{ stop: 'invalid', problem: 'stop_something_new' }]);
  });

  it('says which reason to stop came with arguments that were cut', async () => {
    const cut = [start, open(0, { type: 'tool_use', id: 'c', name: 'get_family', input: {} }), piece(0, { type: 'input_json_delta', partial_json: '{"a"' }), end('max_tokens')];
    expect((await run(cut)).received).toMatchObject([{ type: 'tool' }, { stop: 'invalid', problem: 'arguments_max_tokens' }]);
  });

  it('does not send a blank text back, nor go on with a call whose arguments were cut', async () => {
    const tool = open(1, { type: 'tool_use', id: 'c', name: 'get_family', input: {} });
    expect((await run([start, open(0, { type: 'text', text: '' }), piece(0, { type: 'text_delta', text: '\n\n' }), tool, end('tool_use')])).received.at(-1)).toMatchObject({ blocks: [{ type: 'tool_call', id: 'c', input: {} }] });
    expect((await run([start, tool, piece(1, { type: 'input_json_delta', partial_json: '{"a"' }), end('tool_use')])).received).toMatchObject([{ type: 'tool' }, { stop: 'invalid', blocks: [], problem: 'arguments_tool_use' }]);
  });

  const failure = (status: number | undefined, type: string) => APIError.generate(status, { type: 'error', error: { type, message: 'text' } }, 'text', new Headers());
  const inStream = (type: 'overloaded_error' | 'invalid_request_error') => new APIError(undefined, { type: 'error', error: { type, message: 'text' } }, 'text', undefined, type);
  it.each([
    ['throttled', failure(429, 'rate_limit_error'), true],
    ['overloaded', failure(529, 'overloaded_error'), true],
    ['no permission', failure(403, 'permission_error'), false],
    ['refused input', failure(400, 'invalid_request_error'), false],
    ['network', new APIConnectionError({ message: 'socket' }), true],
    ['overloaded in the middle', [start, inStream('overloaded_error')], true],
    ['refused in the middle', [start, inStream('invalid_request_error')], false],
    ['cut before the reason to stop', [start, open(0, { type: 'text', text: '' }), piece(0, { type: 'text_delta', text: 'Oi' })], true],
  ])('%s: a failure that says whether to try again', async (_name, events, temporary) => {
    await expect(run(events)).rejects.toMatchObject({ name: 'ModelError', temporary });
  });

  const access = { organizationId: 'org', federationRuleId: 'fdrl_1', serviceAccountId: 'svac_1', workspaceId: 'wrkspc_1' };
  /** Calls the model once with the network replaced, and returns what was sent. */
  const callWith = async (answers: Readonly<Record<string, () => Response>>, identity = () => Promise.resolve('signed-by-aws')) => {
    const sent: Request[] = [];
    const before = globalThis.fetch;
    globalThis.fetch = (url, init) => {
      const request = new Request(url as string, init);
      sent.push(request);
      return Promise.resolve(answers[new URL(request.url).pathname]!());
    };
    try {
      const model = new ClaudeLanguageModel(createClaudeClient(access, identity), { modelId: 'claude-model', fields: undefined });
      const error: unknown = await model.stream(request, new AbortController().signal).next().catch((e: unknown) => e);
      return { sent, error };
    } finally {
      globalThis.fetch = before;
    }
  };

  it('exchanges the identity of the function for a short token, with no key and no retry of its own', async () => {
    const { sent, error } = await callWith({
      '/v1/oauth/token': () => Response.json({ access_token: 'short', token_type: 'Bearer', expires_in: 600 }),
      '/v1/messages': () => Response.json({ type: 'error', error: { type: 'overloaded_error', message: 'text' } }, { status: 529 }),
    });
    expect(error).toMatchObject({ temporary: true });
    expect(sent.map(({ url }) => url)).toEqual(['https://api.anthropic.com/v1/oauth/token', 'https://api.anthropic.com/v1/messages']);
    expect(await sent[0]!.json()).toMatchObject({ assertion: 'signed-by-aws', organization_id: 'org', federation_rule_id: 'fdrl_1', service_account_id: 'svac_1', workspace_id: 'wrkspc_1' });
    expect(sent[1]!.headers.get('authorization')).toBe('Bearer short');
    expect(sent[1]!.headers.has('x-api-key')).toBe(false);
  });

  it.each([[401, false], [503, true]])('an identity refused with %i says whether to try again', async (status, temporary) => {
    const { sent, error } = await callWith({ '/v1/oauth/token': () => Response.json({ error: 'x' }, { status }) });
    expect(error).toMatchObject({ name: 'ModelError', temporary });
    expect(sent).toHaveLength(1);
  });

  it.each([[403, false], [503, true]])('AWS refusing the identity with %i says whether to try again', async (httpStatusCode, temporary) => {
    const refusal = new STSServiceException({ name: 'AccessDenied', $fault: 'client', message: 'text', $metadata: { httpStatusCode } });
    const { sent, error } = await callWith({}, () => Promise.reject(refusal));
    expect(error).toMatchObject({ name: 'ModelError', temporary });
    expect(sent).toHaveLength(0);
  });
});
