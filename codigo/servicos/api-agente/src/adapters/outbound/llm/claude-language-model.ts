import Anthropic, { APIError } from '@anthropic-ai/sdk';
import { oidcFederationProvider } from '@anthropic-ai/sdk/lib/credentials/oidc-federation';
import { WorkloadIdentityError } from '@anthropic-ai/sdk/lib/credentials/types';
import type {
  ContentBlockParam,
  MessageCreateParamsStreaming,
  MessageParam,
  RawMessageStreamEvent,
  RedactedThinkingBlockParam,
  ThinkingBlockParam,
  Tool,
} from '@anthropic-ai/sdk/resources/messages';
import { GetWebIdentityTokenCommand, STSClient, STSServiceException } from '@aws-sdk/client-sts';
import type { Photo } from '../../../domain/photo.ts';
import {
  ANY_TOOL,
  ModelError,
  type LanguageModel,
  type ModelBlock,
  type ModelEvent,
  type ModelMessage,
  type ModelRequest,
  type StopReason,
} from '../../../ports/language-model.ts';

export interface ClaudeConfig {
  /** Id of the model without a prefix (`claude-…`); checked in `main/config.ts`. */
  readonly modelId: string;
  /** Options that only the chosen model knows, such as how much it reasons. */
  readonly fields: Readonly<Record<string, unknown>> | undefined;
}

export interface ClaudeClientLike {
  stream(input: MessageCreateParamsStreaming, signal: AbortSignal): Promise<AsyncIterable<RawMessageStreamEvent>>;
}

/** What the account of Anthropic calls the role of the function. These are ids, not secrets. */
export interface ClaudeAccess {
  readonly organizationId: string;
  readonly federationRuleId: string;
  readonly serviceAccountId: string;
  readonly workspaceId: string;
}

const API = 'https://api.anthropic.com';
const EXCHANGE_TIMEOUT_MS = 5_000;

/** A token, signed by AWS, that says which role is calling. */
const awsIdentity = (): (() => Promise<string>) => {
  const sts = new STSClient({ maxAttempts: 2 });
  return async () => {
    const { WebIdentityToken } = await sts.send(new GetWebIdentityTokenCommand({ Audience: [API], SigningAlgorithm: 'RS256', DurationSeconds: 300 }));
    if (!WebIdentityToken) throw new Error('AWS returned no identity token.');
    return WebIdentityToken;
  };
};

/**
 * The API of Anthropic, reached with the role of the function: its AWS identity is exchanged for a short token, so there is
 * no key to keep (ADR-0095). Retries belong to the loop, which counts each one in the limits of the request (ADR-0063 §6).
 */
export const createClaudeClient = (access: ClaudeAccess, identityTokenProvider = awsIdentity()): ClaudeClientLike => {
  const credentials = oidcFederationProvider({
    ...access,
    identityTokenProvider,
    baseURL: API,
    fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(EXCHANGE_TIMEOUT_MS) }),
  });
  const client = new Anthropic({ credentials, baseURL: API, maxRetries: 0 });
  return { stream: (input, signal) => client.messages.create(input, { signal }) };
};

const CACHED = { cache_control: { type: 'ephemeral' } } as const;

const STOPS: Readonly<Record<string, StopReason>> = {
  end_turn: 'end',
  stop_sequence: 'end',
  tool_use: 'tools',
  max_tokens: 'max_tokens',
  refusal: 'filtered',
};

const statusOf = (error: unknown): number | null | undefined => {
  if (error instanceof STSServiceException) return error.$metadata.httpStatusCode;
  if (error instanceof WorkloadIdentityError) return error.statusCode;
  return error instanceof APIError ? error.status : undefined;
};

/** Errors that come inside the stream have no status, and neither has a failure of the network. */
const isTemporary = (error: unknown): boolean => {
  const status = statusOf(error);
  if (typeof status === 'number') return status === 408 || status === 429 || status >= 500;
  return !(error instanceof APIError && error.type === 'invalid_request_error');
};

const photoContent = ({ format, bytes }: Photo): ContentBlockParam => ({
  type: 'image',
  source: { type: 'base64', media_type: `image/${format}`, data: Buffer.from(bytes).toString('base64') },
});

const contentOf = (block: ModelBlock): ContentBlockParam => {
  switch (block.type) {
    case 'text':
      return { type: 'text', text: block.text };
    case 'tool_call':
      return { type: 'tool_use', id: block.id, name: block.name, input: block.input };
    case 'opaque':
      return block.value as ThinkingBlockParam | RedactedThinkingBlockParam;
  }
};

const messageOf = (message: ModelMessage): MessageParam => {
  switch (message.role) {
    case 'user':
      // The photo goes before the text, where the model reads it best.
      return { role: 'user', content: [...(message.photo ? [photoContent(message.photo)] : []), { type: 'text', text: message.text }] };
    case 'assistant':
      return { role: 'assistant', content: message.blocks.map(contentOf) };
    case 'tools':
      return { role: 'user', content: [...message.answers.map(({ callId, failed, content }) => ({ type: 'tool_result' as const, tool_use_id: callId, is_error: failed, content })), ...(message.note ? [{ type: 'text' as const, text: message.note }] : [])] };
  }
};

/** Tools and instructions are the same for everyone of a role, so they are what the provider caches. */
const inputOf = ({ modelId, fields }: ClaudeConfig, { instructions, context, tools, messages, maxOutputTokens, mustUse }: ModelRequest): MessageCreateParamsStreaming => ({
  ...fields,
  model: modelId,
  max_tokens: maxOutputTokens,
  // Conversations are only processed in the United States (DEC-1001). Left out, they could go anywhere in the world.
  inference_geo: 'us',
  stream: true,
  system: [{ type: 'text', text: instructions, ...CACHED }, { type: 'text', text: context }],
  messages: messages.map(messageOf),
  ...(tools.length > 0
    ? {
        tools: tools.map(({ name, description, inputSchema }, index): Tool => ({
          name,
          description,
          input_schema: inputSchema as Tool.InputSchema,
          ...(index === tools.length - 1 ? CACHED : {}),
        })),
        ...(mustUse ? { tool_choice: mustUse === ANY_TOOL ? { type: 'any' as const } : { type: 'tool' as const, name: mustUse } } : {}),
      }
    : {}),
});

type OpenBlock =
  | { readonly type: 'text'; text: string }
  | { readonly type: 'tool_call'; readonly id: string; readonly name: string; json: string }
  | { readonly type: 'thinking'; thinking: string; signature: string }
  | { readonly type: 'redacted_thinking'; readonly data: string };

/** The blocks of an answer, put together from its pieces. */
class Answer {
  readonly #open = new Map<number, OpenBlock>();

  /** Text for the person in this event, if any. */
  add(event: RawMessageStreamEvent): string | undefined {
    if (event.type === 'content_block_start') {
      const { index, content_block: block } = event;
      if (block.type === 'text') this.#open.set(index, { type: 'text', text: block.text });
      if (block.type === 'tool_use') this.#open.set(index, { type: 'tool_call', id: block.id, name: block.name, json: '' });
      if (block.type === 'thinking') this.#open.set(index, { type: 'thinking', thinking: block.thinking, signature: block.signature });
      if (block.type === 'redacted_thinking') this.#open.set(index, { type: 'redacted_thinking', data: block.data });
      return block.type === 'text' ? block.text || undefined : undefined;
    }
    if (event.type !== 'content_block_delta') return undefined;
    const { delta } = event;
    const block = this.#open.get(event.index);
    if (delta.type === 'text_delta' && block?.type === 'text') {
      block.text += delta.text;
      return delta.text || undefined;
    }
    if (delta.type === 'input_json_delta' && block?.type === 'tool_call') block.json += delta.partial_json;
    if (delta.type === 'thinking_delta' && block?.type === 'thinking') block.thinking += delta.thinking;
    if (delta.type === 'signature_delta' && block?.type === 'thinking') block.signature = delta.signature;
    return undefined;
  }

  /** `undefined` when the arguments of a call are not JSON. */
  blocks(): readonly ModelBlock[] | undefined {
    const blocks: ModelBlock[] = [];
    for (const [, block] of [...this.#open].toSorted(([a], [b]) => a - b)) {
      if (block.type === 'tool_call') {
        try {
          blocks.push({ type: 'tool_call', id: block.id, name: block.name, input: block.json ? (JSON.parse(block.json) as unknown) : {} });
        } catch {
          return undefined;
        }
      } else if (block.type !== 'text') {
        blocks.push({ type: 'opaque', value: { ...block } });
      } else if (block.text.trim()) {
        // The provider refuses a blank text sent back to it.
        blocks.push({ type: 'text', text: block.text });
      }
    }
    return blocks;
  }
}

/** Claude through the Messages API of Anthropic (ADR-0095). It has no content filter of its own: see `content-filter.ts`. */
export class ClaudeLanguageModel implements LanguageModel {
  readonly modelId: string;
  readonly #client: ClaudeClientLike;
  readonly #config: ClaudeConfig;

  constructor(client: ClaudeClientLike, config: ClaudeConfig) {
    this.modelId = config.modelId;
    this.#client = client;
    this.#config = config;
  }

  async *stream(request: ModelRequest, signal: AbortSignal): AsyncGenerator<ModelEvent> {
    const answer = new Answer();
    const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, reasoning: 0 };
    let stop: StopReason | undefined;
    let reason = '';
    try {
      for await (const event of await this.#client.stream(inputOf(this.#config, request), signal)) {
        const delta = answer.add(event);
        if (delta) yield { type: 'text', delta };
        if (event.type === 'content_block_start' && event.content_block.type === 'tool_use') yield { type: 'tool', name: event.content_block.name };
        if (event.type === 'message_start') {
          const counted = event.message.usage;
          usage.input = counted.input_tokens;
          usage.cacheRead = counted.cache_read_input_tokens ?? 0;
          usage.cacheWrite = counted.cache_creation_input_tokens ?? 0;
        }
        if (event.type === 'message_delta') {
          reason = event.delta.stop_reason ?? 'none';
          stop = STOPS[reason] ?? 'invalid';
          usage.output = event.usage.output_tokens;
          usage.reasoning = event.usage.output_tokens_details?.thinking_tokens ?? 0;
        }
      }
    } catch (error) {
      throw new ModelError(isTemporary(error), error);
    }
    // The reason to stop and the count come last: without them, the answer was cut.
    if (!stop) throw new ModelError(true);
    const blocks = answer.blocks();
    const problem = blocks ? (stop === 'invalid' ? `stop_${reason}` : undefined) : `arguments_${reason}`;
    yield { type: 'end', stop: blocks ? stop : 'invalid', blocks: blocks ?? [], usage, ...(problem ? { problem } : {}) };
  }
}
