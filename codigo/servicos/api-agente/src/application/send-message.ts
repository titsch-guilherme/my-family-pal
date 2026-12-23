import { setTimeout as sleep } from 'node:timers/promises';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import { AnswerText } from '../domain/answer-text.ts';
import { previewOf, retentionCutoff, titleOf, type Message, type MessagePart } from '../domain/conversation.ts';
import { costOf, monthOf, type ModelPrices, type TurnLimits } from '../domain/limits.ts';
import { CONFIRMATION_MS, confirmationCard, currentCards, type PendingAction } from '../domain/pending-action.ts';
import { requestText, type MessageRequest } from '../domain/message-request.ts';
import { NOTICES, refusalNotice, type NoticePart } from '../domain/notices.ts';
import type { Emit } from '../domain/stream-event.ts';
import { HISTORY_FOR_MODEL, transcriptOf } from '../domain/transcript.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { LanguageModel, ModelMessage } from '../ports/language-model.ts';
import type { MemberContext, MemberContextReader } from '../ports/member-context.ts';
import type { ToolCatalog } from '../ports/tools.ts';
import type { TurnLog } from '../ports/turn-log.ts';
import type { RequestQuota, UsageRepository } from '../ports/usage-repository.ts';
import { INSTRUCTIONS, PROMPT_VERSION, contextFor } from './prompt.ts';
import { runTurn, type TurnResult } from './turn.ts';

/** Time for the tools already started to finish after the deadline of the request. */
const GRACE_MS = 15_000;

export interface Assistant {
  readonly model: LanguageModel;
  readonly prices: ModelPrices;
  readonly tools: ToolCatalog;
}

export interface SendMessageDeps {
  readonly members: MemberContextReader;
  readonly availability: AvailabilityReader;
  readonly conversations: ConversationRepository;
  readonly usage: UsageRepository;
  readonly clock: Clock;
  readonly newId: (at: number) => string;
  readonly limits: TurnLimits;
  readonly quota: RequestQuota;
  /** How often a touch on "Parar" is looked for: it may reach another instance. */
  readonly stopPollMs: number;
  /** `undefined`: no model in this environment. */
  readonly assistant: Assistant | undefined;
}

/** Writes the answer as events. It goes to the end even when nobody is listening anymore (RN-IA-CONVERSA-017). */
export type Answer = (emit: Emit, log: TurnLog) => Promise<void>;

const refused =
  (messageId: string, notice: NoticePart, reason: string): Answer =>
  (emit, log) => {
    log.record('turn.refused', { reason });
    emit({ type: 'message.failed', messageId, notice });
    return Promise.resolve();
  };

const isNotice = (part: MessagePart): part is NoticePart => part.type === 'notice';

/** The same message sent again: the answer that already exists, without asking the model. */
const replay =
  (conversationId: string, message: Message): Answer =>
  (emit) => {
    const { messageId } = message;
    emit({ type: 'message.started', conversationId, messageId });
    message.parts.forEach((part, partIndex) => {
      const text = part.type === 'text' ? String(part.text) : '';
      for (const { delta } of new AnswerText().add(text)) emit({ type: 'text.delta', messageId, partIndex, delta });
    });
    message.parts.forEach((part, partIndex) => {
      if (part.type !== 'text' && part.type !== 'notice') emit({ type: 'part.added', messageId, partIndex, part });
    });
    if (message.state === 'failed') emit({ type: 'message.failed', messageId, notice: message.parts.find(isNotice) ?? NOTICES.failed });
    // Still being written: the stream ends without a final event, and the app reads the conversation (ADR-0056 §5).
    else if (message.state !== 'streaming') emit({ type: 'message.completed', messageId, state: message.state === 'interrupted' ? 'interrupted' : 'complete' });
    return Promise.resolve();
  };

const toModel = (messages: readonly Message[]): ModelMessage[] =>
  transcriptOf(messages).map(({ role, text }) => (role === 'user' ? { role, text } : { role, blocks: [{ type: 'text', text }] }));

const messageFrom = (base: Message, { outcome, parts }: TurnResult): Message => ({
  ...base,
  state: outcome.state,
  parts: outcome.state === 'failed' ? [...parts, outcome.notice] : parts,
});

/** CMD-SendMessage (RF-IA-CONVERSA-002, -011, -012; RF-IA-LIMITES-015). */
export const sendMessageHandler = (deps: SendMessageDeps) => {
  const { members, availability, conversations, usage, clock, newId, limits, quota } = deps;

  /** Aborts when the person stops the answer or deletes the conversation. */
  const watchStop = (userId: string, conversationId: string, messageId: string, log: TurnLog) => {
    const stop = new AbortController();
    const done = new AbortController();
    const watch = async (): Promise<void> => {
      while (!done.signal.aborted) {
        await sleep(deps.stopPollMs, undefined, { signal: done.signal });
        // A failed look does not end the watch: "Parar" would be ignored until the end of the answer.
        const requested = await conversations.stopRequested(userId, conversationId, messageId).catch((error: unknown) => {
          log.error(error);
          return false;
        });
        if (requested) return stop.abort();
      }
    };
    watch().catch((error: unknown) => {
      if (!done.signal.aborted) log.error(error);
    });
    return { stopped: stop.signal, end: () => done.abort() };
  };

  /** The action waiting for the touch, and its card as the last part of the answer. */
  const pendingFrom = ({ member, conversationId, message }: Started, { outcome }: TurnResult): { action: PendingAction; card: MessagePart } | undefined => {
    if (outcome.state !== 'complete' || !outcome.draft) return undefined;
    const { tool, command, summary } = outcome.draft;
    const now = clock.now().getTime();
    const pendingActionId = newId(now);
    const expiresAt = new Date(now + CONFIRMATION_MS).toISOString();
    return {
      action: { pendingActionId, conversationId, messageId: message.messageId, familyId: member.familyId, tool, command, expiresAt, state: 'pending' },
      card: confirmationCard(pendingActionId, summary, member.displayName, expiresAt),
    };
  };

  interface Started {
    readonly caller: Caller;
    readonly member: MemberContext;
    readonly request: MessageRequest;
    readonly assistant: Assistant;
    readonly conversationId: string;
    readonly message: Message;
  }

  const answer =
    (started: Started): Answer =>
    async (emit, log) => {
      const { caller, member, request, assistant, conversationId, message } = started;
      const { messageId } = message;
      const { userId } = caller;
      const startedAt = clock.now();
      emit({ type: 'message.started', conversationId, messageId });
      const watcher = watchStop(userId, conversationId, messageId, log);
      let result: TurnResult;
      try {
        // The person's message and the answer being written are already there.
        const found = await conversations.find(userId, conversationId, HISTORY_FOR_MODEL + 1);
        const history = (found ? currentCards(found, startedAt) : []).filter((each) => each.messageId !== messageId);
        result = await runTurn(
          { model: assistant.model, limits, emit, log },
          {
            messageId,
            instructions: INSTRUCTIONS,
            context: contextFor({ member, locale: request.locale, timeZone: caller.timeZone, now: startedAt }),
            history: toModel(history),
            tools: assistant.tools.offeredTo(member.role),
            toolContext: { caller, member, locale: request.locale, conversationId },
            stopped: watcher.stopped,
          },
        );
        const pending = pendingFrom(started, result);
        const answered = messageFrom(message, result);
        const finished = pending ? { ...answered, parts: [...answered.parts, pending.card] } : answered;
        const cost = costOf(result.usage, assistant.prices);
        if (cost > 0) await usage.addFamilyCost(member.familyId, monthOf(startedAt), cost).catch(log.error);
        const preview = previewOf(finished);
        await conversations.finishTurn(userId, conversationId, finished, { updatedAt: clock.now().toISOString(), ...(preview ? { preview } : {}), ...(pending ? { pendingAction: pending.action } : {}) });
        // Only now: a card the person sees is one they can touch.
        if (pending) emit({ type: 'part.added', messageId, partIndex: finished.parts.length - 1, part: pending.card });
      } catch (error) {
        log.error(error);
        emit({ type: 'message.failed', messageId, notice: NOTICES.failed });
        return;
      } finally {
        watcher.end();
      }
      log.record('turn.completed', {
        conversation_id: conversationId,
        message_id: messageId,
        outcome: result.outcome.state,
        model_id: assistant.model.modelId,
        prompt_version: PROMPT_VERSION,
        catalog_version: assistant.tools.version,
        model_calls: result.modelCalls,
        tool_calls: result.toolCalls,
        input_tokens: result.usage.input,
        output_tokens: result.usage.output,
        cache_read_tokens: result.usage.cacheRead,
        cache_write_tokens: result.usage.cacheWrite,
        duration_ms: clock.now().getTime() - startedAt.getTime(),
      });
      const { outcome } = result;
      emit(outcome.state === 'failed' ? { type: 'message.failed', messageId, notice: outcome.notice } : { type: 'message.completed', messageId, state: outcome.state });
    };

  return async (caller: Caller, request: MessageRequest): Promise<Answer> => {
    const text = requestText(request);
    if (!text) throw new ValidationError('This version answers text and suggestions only.', [{ pointer: '/text', detail: 'required' }]);
    // Read on every request: who left the family, or changed role, is treated as such right away (RN-IA-LIMITES-012).
    const member = await members.read(caller);
    if (!member) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');

    const now = clock.now();
    const userMessageId = newId(now.getTime());
    const messageId = newId(now.getTime() + 1);
    const current = await availability.read(caller.userId, member);
    const refusal = refusalNotice(current);
    if (refusal) return refused(messageId, refusal, current.state);
    if (!deps.assistant) return refused(messageId, NOTICES.unavailable, 'unavailable');
    if (!(await usage.takeRequest(caller.userId, now, quota))) return refused(messageId, NOTICES.rate, 'rate');

    const createdAt = now.toISOString();
    const conversationId = request.conversationId ?? newId(now.getTime());
    const message: Message = { messageId, role: 'assistant', createdAt, state: 'streaming', parts: [] };
    const started = await conversations.startTurn(caller.userId, {
      conversationId,
      ...(request.conversationId ? {} : { title: titleOf(text) }),
      clientMessageId: request.clientMessageId,
      messages: [
        { messageId: userMessageId, role: 'user', createdAt, state: 'complete', inputMode: request.inputMode ?? 'text', parts: [{ type: 'text', text }] },
        message,
      ],
      now: createdAt,
      retainedAfter: retentionCutoff(now),
      busyUntil: new Date(now.getTime() + limits.durationMs + GRACE_MS).toISOString(),
    });
    switch (started.state) {
      case 'started':
        return answer({ caller, member, request, assistant: deps.assistant, conversationId, message });
      case 'busy':
        throw new ConflictError('Another request of this conversation is being answered.', 'request-in-progress');
      case 'missing':
        throw new NotFoundError('Conversation not found.', 'conversation-not-found');
      case 'duplicate': {
        const found = await conversations.find(caller.userId, started.conversationId);
        const existing = found?.messages.find((each) => each.messageId === started.messageId);
        if (!found || !existing) throw new NotFoundError('Conversation not found.', 'conversation-not-found');
        return replay(started.conversationId, currentCards({ ...found, messages: [existing] }, now)[0] ?? existing);
      }
    }
  };
};
