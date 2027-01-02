import type { Photo } from '../domain/photo.ts';

/** Block of a model answer. `opaque` is content of the provider (reasoning) sent back unchanged, and never shown. */
export type ModelBlock =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'tool_call'; readonly id: string; readonly name: string; readonly input: unknown }
  | { readonly type: 'opaque'; readonly value: unknown };

export type ToolCall = Extract<ModelBlock, { type: 'tool_call' }>;

/** `content` is data for the model to read, already serialized. */
export interface ToolAnswer {
  readonly callId: string;
  readonly failed: boolean;
  readonly content: string;
}

export type ModelMessage =
  | { readonly role: 'user'; readonly text: string; readonly photo?: Photo }
  | { readonly role: 'assistant'; readonly blocks: readonly ModelBlock[] }
  /** `note`: from the app, not from a tool. */
  | { readonly role: 'tools'; readonly answers: readonly ToolAnswer[]; readonly note?: string };

export interface ToolSpec {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: object;
}

/** Some tool, and the model decides which. */
export const ANY_TOOL = '*';

export interface ModelRequest {
  /** Same for everyone, so the provider can cache it together with the tools. */
  readonly instructions: string;
  /** Who is asking, and when. */
  readonly context: string;
  readonly tools: readonly ToolSpec[];
  readonly messages: readonly ModelMessage[];
  readonly maxOutputTokens: number;
  /** One of [tools], which the model has to use now: it only chooses the arguments. Or any of them. */
  readonly mustUse?: string | typeof ANY_TOOL;
}

export interface TokenUsage {
  readonly input: number;
  readonly output: number;
  readonly cacheRead: number;
  readonly cacheWrite: number;
  /** Part of [output] that was only reasoning, when the provider tells it. */
  readonly reasoning?: number;
}

/** `filtered`: the provider or its content filter stopped the answer. `invalid`: nothing usable came. */
export type StopReason = 'end' | 'tools' | 'max_tokens' | 'filtered' | 'invalid';

/** What the content filter found, as codes of the provider: never the text it read (RNF-AGENTE-PRIV-002). */
export interface FilterFinding {
  readonly source: 'input' | 'output';
  /** `category:confidence` of each one that blocked, such as `violence:medium`. Empty when the filter did not say. */
  readonly found: readonly string[];
}

export type ModelEvent =
  | { readonly type: 'text'; readonly delta: string }
  /** The model starts to write the call of this tool: the text before it is whole, and the arguments may still take seconds. */
  | { readonly type: 'tool'; readonly name: string }
  | { readonly type: 'end'; readonly stop: StopReason; readonly blocks: readonly ModelBlock[]; readonly usage: TokenUsage; /** Why it is `invalid`, as a code for the record. */ readonly problem?: string; /** Only with `filtered`. */ readonly filter?: FilterFinding };

/** The provider did not answer. `temporary`: worth one more attempt. */
export class ModelError extends Error {
  readonly temporary: boolean;
  /** Characters that the model wrote and the loop did not receive: they were paid for. */
  readonly withheld: number;

  constructor(temporary: boolean, cause?: unknown, withheld = 0) {
    super('The language model did not answer.', { cause });
    this.name = 'ModelError';
    this.temporary = temporary;
    this.withheld = withheld;
  }
}

/** The model proposes; the loop in `application/` decides (ADR-0052). One provider per adapter (ADR-0024). */
export interface LanguageModel {
  /** Goes to the record of the request (RNF-AGENTE-QUAL-003). */
  readonly modelId: string;
  /** Ends with one `end` event, or throws `ModelError`. Aborting `signal` stops the generation. */
  stream(request: ModelRequest, signal: AbortSignal): AsyncIterable<ModelEvent>;
}
