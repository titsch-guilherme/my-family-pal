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
    { role: 'tools', answers: [{ callId: 'c1', failed: true, content: '{}' }] },
  ],
  maxOutputTokens: 500,
};
const start = { type: 'message_start', message: { usage: { input_tokens: 5, output_tokens: 1, cache_read_input_tokens: 7, cache_creation_input_tokens: 8 } } };
const end = (stop_reason: string) => ({ type: 'message_delta', delta: { stop_reason }, usage: { output_tokens: 6 } });
const open = (index: number, content_block: object) => ({ type: 'content_block_start', index, content_block });
const piece = (index: number, delta: object) => ({ type: 'content_block_delta', index, delta });

const run = async (events: object[] | Error, config: Partial<ClaudeConfig> = {}) => {
  let input: MessageCreateParamsStreaming | undefined;
  const stream = async function* () {
    for (const event of events as (object | Error)[]) {
      if (event instanceof Error) throw event;
      yield event as RawMessageStreamEvent;
    }
  };
  const model = new ClaudeLanguageModel(
    {
      stream: (asked) => {
        input = asked;
        return events instanceof Error ? Promise.reject(events) : Promise.resolve(stream());
      },
    },
    { modelId: 'claude-model', fields: undefined, ...config },
  );
  const received: ModelEvent[] = [];
  for await (const event of model.stream(request, new AbortController().signal)) received.push(event);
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
        { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'c1', is_error: true, content: '{}' }] },
      ],
    });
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
      {
        type: 'end',
        stop: 'tools',
        blocks: [
          { type: 'opaque', value: { type: 'thinking', thinking: 'hm', signature: 'sig' } },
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
    ['refusal', 'filtered'],
    ['something_new', 'invalid'],
  ])('%s ends as %s', async (reason, stop) => {
    expect((await run([start, end(reason)])).received).toMatchObject([{ type: 'end', stop }]);
  });

  it('does not send a blank text back, nor go on with a call whose arguments were cut', async () => {
    const tool = open(1, { type: 'tool_use', id: 'c', name: 'get_family', input: {} });
    expect((await run([start, open(0, { type: 'text', text: '' }), piece(0, { type: 'text_delta', text: '\n\n' }), tool, end('tool_use')])).received.at(-1)).toMatchObject({ blocks: [{ type: 'tool_call', id: 'c', input: {} }] });
    expect((await run([start, tool, piece(1, { type: 'input_json_delta', partial_json: '{"a"' }), end('tool_use')])).received).toMatchObject([{ stop: 'invalid', blocks: [] }]);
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

  it('signs with the credentials of the function and names the workspace, with no key and no retry of its own', async () => {
    const sent: Request[] = [];
    const before = { fetch: globalThis.fetch, env: { ...process.env } };
    Object.assign(process.env, { AWS_REGION: 'us-east-1', AWS_ACCESS_KEY_ID: 'AKIDEXAMPLE', AWS_SECRET_ACCESS_KEY: 'example', AWS_SESSION_TOKEN: 'session' });
    globalThis.fetch = (url, init) => {
      sent.push(new Request(url as string, init));
      return Promise.resolve(Response.json({ type: 'error', error: { type: 'overloaded_error', message: 'text' } }, { status: 529 }));
    };
    try {
      const model = new ClaudeLanguageModel(createClaudeClient('wrkspc_01Ab'), { modelId: 'claude-model', fields: undefined });
      await expect(model.stream(request, new AbortController().signal).next()).rejects.toMatchObject({ temporary: true });
    } finally {
      globalThis.fetch = before.fetch;
      process.env = before.env;
    }
    expect(sent).toHaveLength(1);
    expect(sent[0]?.url).toBe('https://aws-external-anthropic.us-east-1.api.aws/v1/messages');
    expect(sent[0]?.headers.get('anthropic-workspace-id')).toBe('wrkspc_01Ab');
    expect(sent[0]?.headers.get('authorization')).toMatch(/^AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE\/\d+\/us-east-1\/aws-external-anthropic\//);
    expect(sent[0]?.headers.has('x-api-key')).toBe(false);
  });
});
