import {
  BedrockRuntimeClient,
  ConverseStreamCommand,
  type ContentBlock,
  type ConverseStreamCommandInput,
  type ConverseStreamCommandOutput,
  type ConverseStreamOutput,
  type Message,
  type ReasoningContentBlock,
  type Tool,
} from '@aws-sdk/client-bedrock-runtime';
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
  type TokenUsage,
} from '../../../ports/language-model.ts';

type Document = NonNullable<ConverseStreamCommandInput['additionalModelRequestFields']>;

export interface BedrockConfig {
  /** Inference profile that stays in the United States (`us.…`, DEC-1001); checked in `main/config.ts`. */
  readonly modelId: string;
  readonly guardrail: { readonly id: string; readonly version: string } | undefined;
  /** Options that only the chosen model knows, such as how much it reasons (`additionalModelRequestFields`). */
  readonly fields: Readonly<Record<string, unknown>> | undefined;
}

export interface BedrockClientLike {
  send(command: ConverseStreamCommand, options: { abortSignal: AbortSignal }): Promise<Pick<ConverseStreamCommandOutput, 'stream'>>;
}

/** Retries belong to the loop, which counts each one in the limits of the request (ADR-0063 §6). */
export const createBedrockClient = (): BedrockClientLike => new BedrockRuntimeClient({ maxAttempts: 1 });

const CACHE_POINT = { cachePoint: { type: 'default' } } as const;

const TEMPORARY = new Set([
  'ThrottlingException',
  'ServiceUnavailableException',
  'ModelTimeoutException',
  'ModelNotReadyException',
  'InternalServerException',
  'ModelStreamErrorException',
  'TimeoutError',
]);

const STOPS: Readonly<Record<string, StopReason>> = {
  end_turn: 'end',
  stop_sequence: 'end',
  tool_use: 'tools',
  max_tokens: 'max_tokens',
  guardrail_intervened: 'filtered',
  content_filtered: 'filtered',
  refusal: 'filtered',
};

const contentOf = (block: ModelBlock): ContentBlock => {
  switch (block.type) {
    case 'text':
      return { text: block.text };
    case 'tool_call':
      return { toolUse: { toolUseId: block.id, name: block.name, input: block.input as Document } };
    case 'opaque':
      return { reasoningContent: block.value as ReasoningContentBlock };
  }
};

/** Before the text, where the model reads an image best. */
const photoContent = (photo: Photo | undefined, isFiltered: boolean): ContentBlock[] => {
  if (!photo) return [];
  const image = { format: photo.format, source: { bytes: photo.bytes } };
  return [isFiltered ? { guardContent: { image } } : { image }];
};

const messageOf = (message: ModelMessage, isFiltered: boolean): Message => {
  switch (message.role) {
    case 'user':
      return { role: 'user', content: [...photoContent(message.photo, isFiltered), isFiltered ? { guardContent: { text: { text: message.text } } } : { text: message.text }] };
    case 'assistant':
      return { role: 'assistant', content: message.blocks.map(contentOf) };
    case 'tools':
      return {
        role: 'user',
        content: [
          ...message.answers.map(({ callId, failed, content }) => ({ toolResult: { toolUseId: callId, status: failed ? ('error' as const) : ('success' as const), content: [{ text: content }] } })),
          ...(message.note ? [{ text: message.note }] : []),
        ],
      };
  }
};

/**
 * With a filter, only the request of now goes through it. Unmarked, the whole history would: paid again in every call, and
 * one refused message would refuse all the next ones.
 */
const messagesOf = (messages: readonly ModelMessage[], hasFilter: boolean): Message[] => {
  const latest = messages.findLastIndex(({ role }) => role === 'user');
  return messages.map((message, index) => messageOf(message, hasFilter && index === latest));
};

/** Tools and instructions are the same for everyone of a role, so they are what the provider caches. */
const inputOf = ({ modelId, guardrail, fields }: BedrockConfig, request: ModelRequest): ConverseStreamCommandInput => ({
  modelId,
  system: [{ text: request.instructions }, CACHE_POINT, { text: request.context }],
  messages: messagesOf(request.messages, guardrail !== undefined),
  inferenceConfig: { maxTokens: request.maxOutputTokens },
  ...(request.tools.length > 0
    ? {
        toolConfig: {
          tools: [
            ...request.tools.map(({ name, description, inputSchema }): Tool => ({ toolSpec: { name, description, inputSchema: { json: inputSchema as Document } } })),
            CACHE_POINT,
          ],
          ...(request.mustUse ? { toolChoice: request.mustUse === ANY_TOOL ? { any: {} } : { tool: { name: request.mustUse } } } : {}),
        },
      }
    : {}),
  // `sync`: no text reaches the person before the filter has read it.
  ...(guardrail ? { guardrailConfig: { guardrailIdentifier: guardrail.id, guardrailVersion: guardrail.version, streamProcessingMode: 'sync' } } : {}),
  ...(fields ? { additionalModelRequestFields: fields as Document } : {}),
});

interface OpenBlock {
  text: string;
  tool?: { readonly id: string; readonly name: string; json: string };
  reasoning?: { text: string; signature: string | undefined; redacted: Uint8Array | undefined };
}

/** The blocks of an answer, put together from its pieces. */
class Answer {
  readonly #open = new Map<number, OpenBlock>();

  #at(index: number | undefined): OpenBlock {
    const key = index ?? 0;
    const block = this.#open.get(key) ?? { text: '' };
    this.#open.set(key, block);
    return block;
  }

  /** Text for the person in this event, if any. */
  add({ contentBlockStart, contentBlockDelta }: ConverseStreamOutput): string | undefined {
    const toolUse = contentBlockStart?.start?.toolUse;
    if (toolUse) this.#at(contentBlockStart.contentBlockIndex).tool = { id: toolUse.toolUseId ?? '', name: toolUse.name ?? '', json: '' };
    const delta = contentBlockDelta?.delta;
    if (!delta) return undefined;
    const block = this.#at(contentBlockDelta.contentBlockIndex);
    if (delta.toolUse && block.tool) block.tool.json += delta.toolUse.input ?? '';
    if (delta.reasoningContent) {
      const { text, signature, redactedContent } = delta.reasoningContent;
      block.reasoning ??= { text: '', signature: undefined, redacted: undefined };
      block.reasoning.text += text ?? '';
      if (signature) block.reasoning.signature = signature;
      if (redactedContent) block.reasoning.redacted = redactedContent;
    }
    block.text += delta.text ?? '';
    return delta.text || undefined;
  }

  /** `undefined` when the arguments of a call are not JSON. */
  blocks(): readonly ModelBlock[] | undefined {
    const blocks: ModelBlock[] = [];
    for (const [, { text, tool, reasoning }] of [...this.#open].toSorted(([a], [b]) => a - b)) {
      if (tool) {
        try {
          blocks.push({ type: 'tool_call', id: tool.id, name: tool.name, input: tool.json ? (JSON.parse(tool.json) as unknown) : {} });
        } catch {
          return undefined;
        }
      } else if (reasoning) {
        const { redacted, signature } = reasoning;
        blocks.push({ type: 'opaque', value: redacted ? { redactedContent: redacted } : { reasoningText: { text: reasoning.text, ...(signature ? { signature } : {}) } } });
      } else if (text.trim()) {
        // The provider refuses a blank text sent back to it.
        blocks.push({ type: 'text', text });
      }
    }
    return blocks;
  }
}

/** Failures after the answer started come as events of the stream. */
const failureIn = (event: ConverseStreamOutput): Error | undefined =>
  event.throttlingException ?? event.serviceUnavailableException ?? event.internalServerException ?? event.modelStreamErrorException ?? event.validationException;

const modelErrorOf = (error: unknown): ModelError => {
  if (error instanceof ModelError) return error;
  const { name, $retryable } = error as Error & { $retryable?: unknown };
  // Without a response of the service it was the network.
  const network = !(error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode && !(error as { $fault?: string }).$fault;
  return new ModelError(TEMPORARY.has(name) || $retryable !== undefined || network, error);
};

/** Amazon Bedrock through ConverseStream, with Guardrails (ADR-0024, ADR-0052). */
export class BedrockLanguageModel implements LanguageModel {
  readonly modelId: string;
  readonly #client: BedrockClientLike;
  readonly #config: BedrockConfig;

  constructor(client: BedrockClientLike, config: BedrockConfig) {
    this.modelId = config.modelId;
    this.#client = client;
    this.#config = config;
  }

  async *stream(request: ModelRequest, signal: AbortSignal): AsyncGenerator<ModelEvent> {
    const answer = new Answer();
    let stop: StopReason = 'invalid';
    let usage: TokenUsage | undefined;
    try {
      const { stream } = await this.#client.send(new ConverseStreamCommand(inputOf(this.#config, request)), { abortSignal: signal });
      for await (const event of stream ?? []) {
        const failure = failureIn(event);
        if (failure) throw failure;
        const delta = answer.add(event);
        if (delta) yield { type: 'text', delta };
        const tool = event.contentBlockStart?.start?.toolUse?.name;
        if (tool) yield { type: 'tool', name: tool };
        if (event.messageStop) stop = STOPS[event.messageStop.stopReason ?? ''] ?? 'invalid';
        const counted = event.metadata?.usage;
        if (counted) {
          usage = {
            input: counted.inputTokens ?? 0,
            output: counted.outputTokens ?? 0,
            cacheRead: counted.cacheReadInputTokens ?? 0,
            cacheWrite: counted.cacheWriteInputTokens ?? 0,
          };
        }
      }
    } catch (error) {
      throw modelErrorOf(error);
    }
    // The count is the last event: without it, the answer was cut.
    if (!usage) throw new ModelError(true);
    const blocks = answer.blocks();
    yield { type: 'end', stop: blocks ? stop : 'invalid', blocks: blocks ?? [], usage };
  }
}
