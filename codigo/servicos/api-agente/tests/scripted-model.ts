import type { LanguageModel, ModelBlock, ModelEvent, ModelRequest, StopReason, TokenUsage } from '../src/ports/language-model.ts';
import { ModelError } from '../src/ports/language-model.ts';

/** One answer of the model, written in the test (ADR-0053: no test calls a real one). */
export interface Reply {
  readonly deltas?: readonly string[];
  readonly calls?: ReadonlyArray<readonly [tool: string, args: unknown]>;
  readonly stop?: StopReason;
  /** Starts with a block of reasoning, as when the provider keeps it apart from the text. */
  readonly reasons?: boolean;
  readonly usage?: Partial<TokenUsage>;
  /** Fails after the deltas; `true`: worth another attempt. */
  readonly fails?: boolean;
  /** Waited after the deltas. */
  readonly until?: Promise<unknown>;
}

export const say = (...deltas: string[]): Reply => ({ deltas });
export const call = (tool: string, args: unknown = {}): Reply => ({ calls: [[tool, args]] });
export const fail = (temporary = true): Reply => ({ fails: temporary });

const USAGE: TokenUsage = { input: 100, output: 20, cacheRead: 0, cacheWrite: 0 };

/** Answers in order. A script that runs out is an error of the test. */
export class ScriptedModel implements LanguageModel {
  readonly modelId = 'us.scripted';
  readonly requests: ModelRequest[] = [];
  readonly #script: Reply[];

  constructor(...script: Reply[]) {
    this.#script = [...script];
  }

  add(...script: Reply[]): void {
    this.#script.push(...script);
  }

  async *stream(request: ModelRequest, signal: AbortSignal): AsyncGenerator<ModelEvent> {
    this.requests.push({ ...request, messages: [...request.messages] });
    const reply = this.#script.shift();
    if (!reply) throw new Error('The script of the model ran out.');
    const { deltas = [], calls = [] } = reply;
    for (const delta of deltas) yield { type: 'text', delta };
    for (const [name] of calls.slice(0, 1)) yield { type: 'tool', name };
    if (reply.until) {
      const aborted = Promise.withResolvers<never>();
      signal.addEventListener('abort', () => aborted.reject(new ModelError(true)), { once: true });
      await Promise.race([reply.until, aborted.promise]);
    }
    if (reply.fails !== undefined) throw new ModelError(reply.fails);
    const blocks: ModelBlock[] = [
      ...(reply.reasons ? [{ type: 'opaque' as const, value: { type: 'thinking', thinking: 'The person wants it.', signature: 's' } }] : []),
      ...(deltas.length > 0 ? [{ type: 'text' as const, text: deltas.join('') }] : []),
      ...calls.map(([name, input], index) => ({ type: 'tool_call' as const, id: `call-${this.requests.length}-${index}`, name, input })),
    ];
    yield { type: 'end', stop: reply.stop ?? (calls.length > 0 ? 'tools' : 'end'), blocks, usage: { ...USAGE, ...reply.usage } };
  }
}
