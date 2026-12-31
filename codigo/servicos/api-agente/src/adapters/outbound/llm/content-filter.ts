import { ApplyGuardrailCommand, BedrockRuntimeClient, type ApplyGuardrailCommandOutput, type GuardrailContentBlock } from '@aws-sdk/client-bedrock-runtime';
import { ModelError, type LanguageModel, type ModelEvent, type ModelRequest } from '../../../ports/language-model.ts';

export interface GuardrailConfig {
  readonly id: string;
  readonly version: string;
}

export interface GuardrailClientLike {
  send(command: ApplyGuardrailCommand, options: { abortSignal: AbortSignal }): Promise<Pick<ApplyGuardrailCommandOutput, 'action'>>;
}

/** One quick retry: a filter that does not answer ends the whole request. */
export const createGuardrailClient = (): GuardrailClientLike => new BedrockRuntimeClient({ maxAttempts: 2 });

/** The first piece is short, so the person starts to read soon. The others have the size that the filter charges for. */
const FIRST_PIECE = 200;
const PIECE = 1_000;

/** Where to cut `size` characters without breaking a word, if there is a space. */
const cutAt = (text: string, size: number): number => {
  const space = text.lastIndexOf(' ', size - 1);
  return space > 0 ? space + 1 : size;
};

const NOTHING_USED = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };

/**
 * Amazon Bedrock Guardrails around a model of another provider (RNF-AGENTE-SEG-015, ADR-0095): reads the request of now
 * before the model does, and each piece of the answer before the person does. When the filter does not answer, nothing passes.
 */
export class FilteredLanguageModel implements LanguageModel {
  readonly modelId: string;
  readonly #model: LanguageModel;
  readonly #client: GuardrailClientLike;
  readonly #guardrail: GuardrailConfig;

  constructor(model: LanguageModel, client: GuardrailClientLike, guardrail: GuardrailConfig) {
    this.modelId = model.modelId;
    this.#model = model;
    this.#client = client;
    this.#guardrail = guardrail;
  }

  async #passes(source: 'INPUT' | 'OUTPUT', content: GuardrailContentBlock[], signal: AbortSignal): Promise<boolean> {
    try {
      const { id, version } = this.#guardrail;
      const { action } = await this.#client.send(new ApplyGuardrailCommand({ guardrailIdentifier: id, guardrailVersion: version, source, content }), { abortSignal: signal });
      return action === 'NONE';
    } catch (error) {
      // Already retried by the client.
      throw new ModelError(false, error);
    }
  }

  async *stream(request: ModelRequest, signal: AbortSignal): AsyncGenerator<ModelEvent> {
    // Only what the person has just written. In the next calls of the same request the last message is of the tools.
    const latest = request.messages.at(-1);
    if (latest?.role === 'user') {
      const { photo, text } = latest;
      const content: GuardrailContentBlock[] = [
        ...(photo ? [{ image: { format: photo.format, source: { bytes: photo.bytes } } }] : []),
        ...(text.trim() ? [{ text: { text, qualifiers: ['guard_content' as const] } }] : []),
      ];
      if (content.length > 0 && !(await this.#passes('INPUT', content, signal))) {
        yield { type: 'end', stop: 'filtered', blocks: [], usage: NOTHING_USED };
        return;
      }
    }

    let waiting = '';
    let size = FIRST_PIECE;
    let isRefused = false;
    let withheld = 0;
    try {
      for await (const event of this.#model.stream(request, signal)) {
        if (event.type === 'text') {
          withheld += event.delta.length;
          // A refused answer is still read to the end, because its count of tokens comes last.
          if (isRefused) continue;
          waiting += event.delta;
          while (waiting.length >= size) {
            const piece = waiting.slice(0, cutAt(waiting, size));
            waiting = waiting.slice(piece.length);
            size = PIECE;
            isRefused = !(await this.#passes('OUTPUT', [{ text: { text: piece } }], signal));
            if (isRefused) break;
            withheld -= piece.length;
            yield { type: 'text', delta: piece };
          }
          continue;
        }
        if (!isRefused && waiting.trim()) isRefused = !(await this.#passes('OUTPUT', [{ text: { text: waiting } }], signal));
        if (!isRefused && waiting) yield { type: 'text', delta: waiting };
        yield isRefused ? { ...event, stop: 'filtered', blocks: [] } : event;
      }
    } catch (error) {
      throw error instanceof ModelError ? new ModelError(error.temporary, error.cause, withheld) : error;
    }
  }
}
