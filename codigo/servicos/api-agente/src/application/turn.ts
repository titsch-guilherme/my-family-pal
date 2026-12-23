import { AnswerText } from '../domain/answer-text.ts';
import type { MessagePart } from '../domain/conversation.ts';
import type { ActionDraft } from '../domain/pending-action.ts';
import type { TurnLimit, TurnLimits } from '../domain/limits.ts';
import { NOTICES, type NoticePart } from '../domain/notices.ts';
import type { Emit } from '../domain/stream-event.ts';
import { ModelError, type LanguageModel, type ModelEvent, type ModelMessage, type ModelRequest, type TokenUsage, type ToolAnswer, type ToolCall } from '../ports/language-model.ts';
import type { AssistantTool, ToolContext, ToolOutcome } from '../ports/tools.ts';
import type { TurnLog } from '../ports/turn-log.ts';

const MODEL_ATTEMPTS = 2;

/** Longest result of a tool handed to the model: a few thousand tokens. */
const MAX_RESULT_CHARS = 20_000;

/** Rough size of a token, for the calls that end without the count of the provider. */
const CHARS_PER_TOKEN = 4;

export interface TurnInput {
  readonly messageId: string;
  readonly instructions: string;
  readonly context: string;
  readonly history: readonly ModelMessage[];
  readonly tools: readonly AssistantTool[];
  readonly toolContext: ToolContext;
  /** Aborted when the person touches "Parar". */
  readonly stopped: AbortSignal;
}

export interface TurnDeps {
  readonly model: LanguageModel;
  readonly limits: TurnLimits;
  readonly emit: Emit;
  readonly log: TurnLog;
}

export interface TurnResult {
  readonly outcome: { readonly state: 'complete'; readonly draft?: ActionDraft } | { readonly state: 'interrupted' } | { readonly state: 'failed'; readonly notice: NoticePart };
  readonly parts: readonly MessagePart[];
  readonly usage: TokenUsage;
  readonly modelCalls: number;
  readonly toolCalls: number;
}

/** Ends the request from wherever it is. */
class TurnEnd extends Error {
  readonly outcome: TurnResult['outcome'];

  constructor(outcome: TurnResult['outcome']) {
    super('turn ended');
    this.outcome = outcome;
  }
}

const failed = (notice: NoticePart): TurnEnd => new TurnEnd({ state: 'failed', notice });

/** Same arguments in another order are the same call. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner) ? Object.fromEntries(Object.entries(inner).toSorted(([a], [b]) => (a < b ? -1 : 1))) : inner,
  ) ?? '';

const PROBLEMS: Readonly<Record<Exclude<ToolOutcome['state'], 'ok' | 'failed' | 'to_confirm'>, string>> = {
  denied: 'The person has no permission for this. Tell them; do not try another way.',
  rejected: 'The service refused these values. Explain, or ask for what is missing.',
  not_found: 'Not found. Tell the person, or ask which one they mean.',
};

const answerOf = (callId: string, outcome: ToolOutcome): ToolAnswer => {
  if (outcome.state === 'ok') {
    const data = JSON.stringify(outcome.result) ?? 'null';
    const content = data.length > MAX_RESULT_CHARS ? JSON.stringify({ truncated: true, data: data.slice(0, MAX_RESULT_CHARS) }) : `{"data":${data}}`;
    return { callId, failed: false, content };
  }
  // Only when the round proposed more than one: a single one ends the request, for the person to decide.
  if (outcome.state === 'to_confirm') return { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: 'One change at a time. Propose only the first one.' }) };
  const problem = outcome.state === 'failed' ? 'The service did not answer.' : PROBLEMS[outcome.state];
  return { callId, failed: true, content: JSON.stringify({ error: outcome.state, message: problem }) };
};

/** What one request already did: decides, for each call the model proposes, whether it goes out (ADR-0063 §3). */
class ToolGate {
  readonly #tools: ReadonlyMap<string, AssistantTool>;
  readonly #context: ToolContext;
  readonly #log: TurnLog;
  readonly #answered = new Map<string, Promise<ToolOutcome>>();
  readonly #closed = new Set<string>();
  #repeats = 0;
  #invalidRounds = 0;

  constructor(tools: readonly AssistantTool[], context: ToolContext, log: TurnLog) {
    this.#tools = new Map(tools.map((tool) => [tool.name, tool]));
    this.#context = context;
    this.#log = log;
  }

  /** Answers to one round of calls, in order, or the limit that ends the request. Queries of a round run together. */
  async run(calls: readonly ToolCall[]): Promise<{ readonly answers: readonly ToolAnswer[]; readonly unavailable: boolean; readonly drafts: readonly ActionDraft[] } | { readonly cut: TurnLimit; readonly tool: string }> {
    const pending: Array<Promise<ToolOutcome> | string> = [];
    let invalid: string | undefined;
    // The whole round is decided before anything goes out: a round that ends the request calls no service.
    const accepted: Array<() => void> = [];
    for (const call of calls) {
      const tool = this.#tools.get(call.name);
      const key = `${call.name} ${canonical(call.input)}`;
      const problems = tool ? tool.validate(call.input) : ['This tool does not exist.'];
      const previous = this.#answered.get(key);
      if (!tool || problems.length > 0) {
        this.#log.record('tool.blocked', { tool: tool?.name ?? 'unknown', reason: tool ? 'invalid_args' : 'not_offered' });
        invalid = tool?.name ?? 'unknown';
        pending.push(`Not executed. ${problems.join(' ')}`);
      } else if (previous) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'repeated' });
        this.#repeats += 1;
        if (this.#repeats > 1) return { cut: 'repeatedCall', tool: tool.name };
        pending.push(previous);
      } else if (this.#closed.has(tool.name)) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'refused_before' });
        pending.push('Not executed. This tool was already refused in this request.');
      } else {
        const { promise, resolve } = Promise.withResolvers<ToolOutcome>();
        this.#answered.set(key, promise);
        accepted.push(() => resolve(this.#execute(tool, call.input as Record<string, unknown>)));
        pending.push(promise);
      }
    }
    if (invalid) {
      this.#invalidRounds += 1;
      if (this.#invalidRounds > 1) return { cut: 'invalidCall', tool: invalid };
    }
    for (const go of accepted) go();

    const outcomes = await Promise.all(pending);
    return {
      drafts: outcomes.flatMap((outcome) => (typeof outcome !== 'string' && outcome.state === 'to_confirm' ? [outcome.draft] : [])),
      unavailable: outcomes.some((outcome) => typeof outcome !== 'string' && outcome.state === 'failed'),
      answers: outcomes.map((outcome, index) => {
        const callId = (calls[index] as ToolCall).id;
        return typeof outcome === 'string' ? { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: outcome }) } : answerOf(callId, outcome);
      }),
    };
  }

  async #execute(tool: AssistantTool, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome> {
    const startedAt = Date.now();
    const outcome = await tool.run(this.#context, args);
    if (outcome.state !== 'ok' && outcome.state !== 'to_confirm') this.#closed.add(tool.name);
    this.#log.record('tool.finished', { tool: tool.name, outcome: outcome.state, duration_ms: Date.now() - startedAt });
    return outcome;
  }
}

/**
 * The loop of the agent (ADR-0052): the model proposes, the gate decides and executes, until there is an answer or a
 * limit of ADR-0063 ends the request. It never throws: whatever happens becomes an outcome the person can read.
 */
export const runTurn = async (deps: TurnDeps, input: TurnInput): Promise<TurnResult> => {
  const { model, limits, emit, log } = deps;
  const { messageId, stopped } = input;
  const deadline = AbortSignal.timeout(limits.durationMs);
  const signal = AbortSignal.any([stopped, deadline]);
  const gate = new ToolGate(input.tools, input.toolContext, log);
  const text = new AnswerText();
  const messages: ModelMessage[] = [...input.history];
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  let modelCalls = 0;
  let toolCalls = 0;

  const cut = (limit: TurnLimit, tool?: string): TurnEnd => {
    log.record('turn.limited', { limit, ...(tool ? { tool } : {}), model_calls: modelCalls, tool_calls: toolCalls });
    return failed(NOTICES.attempts);
  };

  const checkSignals = (): void => {
    if (stopped.aborted) throw new TurnEnd({ state: 'interrupted' });
    if (deadline.aborted) throw cut('durationMs');
  };

  /** One answer of the model. The second attempt only happens while the person has not seen any text of the first. */
  const ask = async (): Promise<Extract<ModelEvent, { type: 'end' }>> => {
    const request: ModelRequest = {
      instructions: input.instructions,
      context: input.context,
      tools: input.tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
      messages,
      maxOutputTokens: limits.outputTokensPerCall,
    };
    for (let attempt = 1; ; attempt += 1) {
      checkSignals();
      if (modelCalls >= limits.modelCalls) throw cut('modelCalls');
      modelCalls += 1;
      let received = 0;
      try {
        for await (const event of model.stream(request, signal)) {
          if (event.type === 'end') {
            usage.input += event.usage.input;
            usage.output += event.usage.output;
            usage.cacheRead += event.usage.cacheRead;
            usage.cacheWrite += event.usage.cacheWrite;
            checkSignals();
            return event;
          }
          // Counted below, like any call cut halfway.
          if (stopped.aborted) throw new ModelError(false);
          received += event.delta.length;
          for (const delta of text.add(event.delta)) emit({ type: 'text.delta', messageId, ...delta });
        }
        throw new ModelError(true);
      } catch (error) {
        if (error instanceof TurnEnd) throw error;
        // Stopping or failing halfway still costs, so it still counts.
        if (signal.aborted || received > 0) {
          usage.input += Math.ceil(JSON.stringify(request).length / CHARS_PER_TOKEN);
          usage.output += Math.ceil(received / CHARS_PER_TOKEN);
        }
        checkSignals();
        if (!(error instanceof ModelError)) throw error;
        if (error.temporary && received === 0 && attempt < MODEL_ATTEMPTS) continue;
        log.record('turn.failed', { reason: 'model_unavailable', temporary: error.temporary, error_type: error.cause instanceof Error ? error.cause.name : 'none' });
        throw failed(NOTICES.unavailable);
      }
    }
  };

  /** The action to confirm, when the round proposed exactly one. */
  const useTools = async (calls: readonly ToolCall[]): Promise<ActionDraft | undefined> => {
    if (toolCalls + calls.length > limits.toolCalls) throw cut('toolCalls');
    if (modelCalls >= limits.modelCalls) throw cut('modelCalls');
    if (usage.input + usage.cacheWrite >= limits.inputTokens) throw cut('inputTokens');
    toolCalls += calls.length;
    emit({ type: 'tool.started', messageId, statusKey: 'assistant.status.reading' });
    const round = await gate.run(calls);
    const draft = 'drafts' in round && round.drafts.length === 1 ? round.drafts[0] : undefined;
    const wrong = 'cut' in round || (!draft && round.answers.some((answer) => answer.failed));
    emit({ type: 'tool.finished', messageId, state: wrong ? 'failed' : 'done' });
    if ('cut' in round) throw cut(round.cut, round.tool);
    checkSignals();
    if (round.unavailable) {
      log.record('turn.failed', { reason: 'service_unavailable' });
      throw failed(NOTICES.failed);
    }
    if (!draft) messages.push({ role: 'tools', answers: round.answers });
    return draft;
  };

  const converse = async (): Promise<TurnResult['outcome']> => {
    for (;;) {
      const answer = await ask();
      text.close();
      const calls = answer.blocks.filter((block) => block.type === 'tool_call');
      if (answer.stop === 'tools' && calls.length > 0) {
        messages.push({ role: 'assistant', blocks: answer.blocks });
        const draft = await useTools(calls);
        // The card says it all: asking the model for more would only cost.
        if (draft) return { state: 'complete', draft };
      } else if (answer.stop === 'end' && !text.isEmpty) {
        return { state: 'complete' };
      } else if (answer.stop === 'max_tokens') {
        throw cut('outputTokensPerCall');
      } else {
        log.record('turn.failed', { reason: answer.stop === 'filtered' ? 'filtered' : 'no_answer' });
        throw failed(NOTICES.failed);
      }
    }
  };

  const finish = (outcome: TurnResult['outcome']): TurnResult => ({ outcome, parts: text.parts(), usage, modelCalls, toolCalls });
  try {
    return finish(await converse());
  } catch (error) {
    if (error instanceof TurnEnd) return finish(error.outcome);
    log.error(error);
    log.record('turn.failed', { reason: 'unexpected' });
    return finish({ state: 'failed', notice: NOTICES.failed });
  }
};
