import { setTimeout as sleep } from 'node:timers/promises';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import { AnswerText } from '../domain/answer-text.ts';
import { openOption } from '../domain/choice.ts';
import type { Signal, SignalCounts } from '../domain/alerts.ts';
import { attemptToReplace, previewOf, retentionCutoff, titleOf, type Message, type MessagePart } from '../domain/conversation.ts';
import { costOf, type ModelPrices, type TurnLimits } from '../domain/limits.ts';
import { CONFIRMATION_MS, PROPOSAL_MS, cardsForModel, confirmationCard, currentCards, proposalCard, summaryOf, type PendingAction } from '../domain/pending-action.ts';
import { EMERGENCY_NOTICE, citesEmergency } from '../domain/emergency.ts';
import { localDate } from '../domain/local-date.ts';
import { requestText, type MessageRequest } from '../domain/message-request.ts';
import { PAIN_NOTICE, citesPain } from '../domain/pain.ts';
import { isOfSetDone, setToolFor } from '../domain/logged-set.ts';
import { asksAboutLast, asksAboutOff, asksForMore, asksToDelete, madeIn, onlyChanges, onlyWantsToKnow, wantsComposite, type Made } from '../domain/made-before.ts';
import { mayAnswerInEnglish } from '../domain/english-lead.ts';
import { NOTICES, refusalNotice, type NoticePart } from '../domain/notices.ts';
import { PHOTO_SENT, maySendPhotos, photoOf, type Photo } from '../domain/photo.ts';
import type { Emit } from '../domain/stream-event.ts';
import { EARLIER_FOR_MODEL, HISTORY_FOR_MODEL, transcriptOf, type Asked } from '../domain/transcript.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository, SentRequest } from '../ports/conversation-repository.ts';
import type { LanguageModel, ModelMessage } from '../ports/language-model.ts';
import type { MemberContext, MemberContextReader } from '../ports/member-context.ts';
import type { PhotoStore, TakenPhoto } from '../ports/photo-store.ts';
import type { ToolCatalog } from '../ports/tools.ts';
import type { TurnLog } from '../ports/turn-log.ts';
import type { RequestQuota, UsageRepository } from '../ports/usage-repository.ts';
import { recorderFor } from './action-recorder.ts';
import { INSTRUCTIONS, PROMPT_VERSION, contextFor } from './prompt.ts';
import { watchRequest } from './request-watch.ts';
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
  readonly actions: ActionLog;
  readonly clock: Clock;
  readonly newId: (at: number) => string;
  /** Read on every request: the team changes them (RF-BKO-USOIA-004). */
  readonly limits: () => Promise<TurnLimits>;
  readonly quota: RequestQuota;
  /** How often a touch on "Parar" is looked for: it may reach another instance. */
  readonly stopPollMs: number;
  /** `undefined`: no model in this environment. */
  readonly assistant: Assistant | undefined;
  /** `undefined`: no photos in this environment. */
  readonly photos: PhotoStore | undefined;
  readonly dependentPhotos: boolean;
}

/** Writes the answer as events. It goes to the end even when nobody is listening anymore (RN-IA-CONVERSA-017). */
export type Answer = (emit: Emit, log: TurnLog) => Promise<void>;

const refused =
  (messageId: string, safety: NoticePart | undefined, notice: NoticePart, reason: string): Answer =>
  (emit, log) => {
    log.record('turn.refused', { reason });
    if (safety) emit({ type: 'part.added', messageId, partIndex: 0, part: safety });
    emit({ type: 'message.failed', messageId, notice });
    return Promise.resolve();
  };

const NO_SIGNALS: SignalCounts = { serviceRefusals: 0, executorBlocks: 0, limitedRequests: 0 };
const signalOf = ({ userId }: Caller, { familyId, familyName, displayName }: MemberContext, at: Date, counts: SignalCounts): Signal => ({ at: at.toISOString(), familyId, familyName, userId, userName: displayName, ...counts });

/** By words, and never lost with the answer (RN-IA-LIMITES-017). Pain is only of who is working out, and an emergency says more (RN-IA-TREINO-010). */
const safetyNotice = (text: string, { sessionContext }: MessageRequest): NoticePart | undefined => {
  if (citesEmergency(text)) return EMERGENCY_NOTICE;
  return sessionContext && citesPain(text) ? PAIN_NOTICE : undefined;
};

const isNotice = (part: MessagePart): part is NoticePart => part.type === 'notice';

/** The same message sent again: the answer that already exists, without asking the model. */
const replay =
  (conversationId: string, message: Message): Answer =>
  (emit) => {
    const { messageId } = message;
    emit({ type: 'message.started', conversationId, messageId });
    // Why it failed is the last part, and has an event of its own.
    const failure = message.state === 'failed' ? message.parts.findLast(isNotice) : undefined;
    message.parts.forEach((part, partIndex) => {
      const answer = new AnswerText();
      for (const { delta } of [...answer.add(part.type === 'text' ? String(part.text) : ''), ...answer.close()]) emit({ type: 'text.delta', messageId, partIndex, delta });
    });
    message.parts.forEach((part, partIndex) => {
      if (part.type !== 'text' && part !== failure) emit({ type: 'part.added', messageId, partIndex, part });
    });
    if (message.state === 'failed') emit({ type: 'message.failed', messageId, notice: failure ?? NOTICES.failed });
    // Still being written: the stream ends without a final event, and the app reads the conversation (ADR-0056 §5).
    else if (message.state !== 'streaming') emit({ type: 'message.completed', messageId, state: message.state === 'interrupted' ? 'interrupted' : 'complete' });
    return Promise.resolve();
  };

const madeText = ({ onCard, id }: Made): string => JSON.stringify({ done: true, ...(onCard ? { message: 'The app showed the card, and the person touched its button: it is done.' } : {}), ...(id ? { id } : {}) });

/** The photo goes with the request of now, the last message: the ones before it were not kept. */
const toModel = (messages: readonly Message[], asked: Asked | undefined, photo: Photo | undefined): ModelMessage[] =>
  transcriptOf(messages, asked).flatMap(({ role, text, made }, index, { length }): ModelMessage[] => {
    if (role === 'user') return [{ role, text, ...(photo && index === length - 1 ? { photo } : {}) }];
    const said: ModelMessage = { role, blocks: [{ type: 'text', text }] };
    if (!made) return [said];
    // As it was then: without them, the model takes what it said, and the card too, for something it never did (DIV-2814, DIV-2835).
    const calls = made.map(({ tool, args }, position) => ({ type: 'tool_call' as const, id: `before-${index}-${position}`, name: tool, input: args }));
    return [{ role, blocks: calls }, { role: 'tools', answers: made.map((each, position) => ({ callId: calls[position]?.id ?? '', failed: false, content: madeText(each) })) }, said];
  });

/** What is not made again, because the request does not ask for anything: a button and a photo always do. */
const closedFor = (history: readonly Message[], text: string, asks: boolean): readonly Made[] => {
  const last = history.findLast(({ role }) => role === 'assistant')?.parts.findLast(({ type }) => type === 'text')?.text;
  return asks || asksForMore(text, /\?[^\p{L}\p{N}]*$/u.test(String(last ?? ''))) ? [] : history.flatMap(madeIn);
};

const messageFrom = (base: Message, { outcome, parts, changed, made }: TurnResult, cards: readonly MessagePart[]): Message => ({
  ...base,
  state: outcome.state,
  parts: outcome.state === 'failed' ? [...parts, ...cards, outcome.notice] : [...parts, ...cards],
  ...(outcome.state === 'failed' && outcome.filtered ? { filtered: true } : {}),
  ...(outcome.state === 'failed' && changed ? { changed: true } : {}),
  ...(made.length > 0 ? { made } : {}),
});

/** CMD-SendMessage (RF-IA-CONVERSA-002, -011, -012; RF-IA-LIMITES-015). */
export const sendMessageHandler = (deps: SendMessageDeps) => {
  const { members, availability, conversations, usage, clock, newId, quota } = deps;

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

  /** A new request already replaced it, and it can still be adjusted. */
  const lastProposal = async (userId: string, history: readonly Message[]): Promise<Asked | undefined> => {
    const card = history.flatMap(({ parts }) => parts).findLast(({ type }) => type === 'proposal');
    if (!card || card.state === 'saved') return undefined;
    const pendingActionId = String(card.pendingActionId);
    const args = (await conversations.findAction(userId, pendingActionId))?.proposal?.asked;
    return args && { pendingActionId, args };
  };

  /** What the touched button says is what was asked. */
  const chosenText = async (userId: string, { conversationId, choice }: MessageRequest): Promise<string | undefined> => {
    if (!choice || !conversationId) return undefined;
    const option = openOption((await conversations.find(userId, conversationId, 1))?.messages ?? [], choice);
    if (!option) throw new ConflictError('This question is no longer open.', 'choice-not-open');
    return option.label;
  };

  /** The action waiting for the touch, and its card as the last part of the answer. */
  const pendingFrom = ({ member, conversationId, message }: Started, { outcome }: TurnResult): { action: PendingAction; card: MessagePart } | undefined => {
    if (outcome.state !== 'complete') return undefined;
    const { drafts = [], proposal } = outcome;
    if (drafts.length === 0 && !proposal) return undefined;
    const now = clock.now().getTime();
    const pendingActionId = newId(now);
    const expiresAt = new Date(now + (proposal ? PROPOSAL_MS : CONFIRMATION_MS)).toISOString();
    const waiting = { pendingActionId, conversationId, messageId: message.messageId, familyId: member.familyId, actor: { memberId: member.memberId, displayName: member.displayName, role: member.role }, expiresAt, state: 'pending' } as const;
    if (proposal) {
      const { steps, content, link, asked } = proposal;
      return { action: { ...waiting, steps, proposal: { kind: content.kind, saveEnabled: content.saveEnabled, link, asked } }, card: proposalCard(pendingActionId, content, expiresAt) };
    }
    return {
      action: { ...waiting, steps: drafts.map(({ step }) => step) },
      card: confirmationCard(pendingActionId, summaryOf(drafts), member.displayName, expiresAt),
    };
  };

  interface Started {
    readonly caller: Caller;
    readonly member: MemberContext;
    readonly request: MessageRequest;
    readonly assistant: Assistant;
    readonly limits: TurnLimits;
    readonly conversationId: string;
    readonly message: Message;
    /** What the person asked. */
    readonly text: string;
    readonly photo: Photo | undefined;
  }

  const answer =
    (started: Started): Answer =>
    async (emit, log) => {
      const { caller, member, request, assistant, limits, conversationId, message, text, photo } = started;
      const watched = watchRequest(log);
      const { messageId } = message;
      const { userId } = caller;
      const startedAt = clock.now();
      emit({ type: 'message.started', conversationId, messageId });
      const safety = safetyNotice(text, request);
      const watcher = watchStop(userId, conversationId, messageId, log);
      let result: TurnResult | undefined;
      try {
        // The person's message and the answer being written are already there.
        const found = await conversations.find(userId, conversationId, HISTORY_FOR_MODEL + EARLIER_FOR_MODEL + 1);
        const history = (found ? cardsForModel(found, startedAt) : []).filter((each) => each.messageId !== messageId);
        result = await runTurn(
          { model: assistant.model, limits, emit, log: watched.log, records: { newId: () => newId(clock.now().getTime()), now: () => clock.now(), write: recorderFor(deps)({ caller, member, conversationId }) } },
          {
            messageId,
            instructions: INSTRUCTIONS,
            context: contextFor({ member, locale: request.locale, timeZone: caller.timeZone, now: startedAt, workout: request.sessionContext }),
            history: toModel(history, await lastProposal(userId, history), photo),
            tools: assistant.tools.offeredTo(member.role, deps.photos !== undefined && maySendPhotos(member.role, deps.dependentPhotos)),
            toolContext: { caller, member, locale: request.locale, conversationId, now: startedAt, today: localDate(startedAt, caller.timeZone), isOfSetDone: isOfSetDone(text, history), ...(request.sessionContext ? { workout: request.sessionContext } : {}) },
            closed: closedFor(history, text, request.choice !== undefined || photo !== undefined),
            toChange: !request.choice && !photo && onlyChanges(text) ? history.flatMap(madeIn) : [],
            wantsChange: !request.choice && !photo && onlyChanges(text),
            isComposite: wantsComposite(history, text),
            isOfLast: !request.choice && !photo && asksAboutLast(text) && history.filter(({ role }) => role === 'assistant').slice(-1).flatMap(madeIn).some(({ offPhone }) => !offPhone),
            isLastOff: !request.choice && !photo && asksAboutOff(text, history, request.sessionContext),
            request: text,
            toDelete: !request.choice && !photo && asksToDelete(text),
            inEnglish: mayAnswerInEnglish(text),
            wantsToKnow: !request.choice && !photo && onlyWantsToKnow(text),
            mustUse: request.sessionContext && !request.choice && !photo ? setToolFor(text, history, request.sessionContext) : undefined,
            stopped: watcher.stopped,
          },
        );
        const pending = pendingFrom(started, result);
        const { choice } = result.outcome.state === 'complete' ? result.outcome : {};
        const question: readonly MessagePart[] = choice ? [{ type: 'choice', choiceId: newId(clock.now().getTime()), options: choice }] : [];
        const cards = [...result.cards, ...question, ...(safety ? [safety] : []), ...(pending ? [pending.card] : [])];
        const finished = messageFrom(message, result, cards);
        const [microUsd, cut] = [costOf(result.usage, assistant.prices), watched.cut()];
        if (microUsd > 0 || cut) await usage.addFamilyUse(member, startedAt, { microUsd, cut }).catch(log.error);
        const signals = watched.signals();
        if (signals) await usage.addSignal(signalOf(caller, member, startedAt, signals)).catch(log.error);
        const preview = previewOf(finished);
        await conversations.finishTurn(userId, conversationId, finished, { updatedAt: clock.now().toISOString(), ...(preview ? { preview } : {}), ...(pending ? { pendingAction: pending.action } : {}) });
        // Only now: a card the person sees is one they can touch.
        for (const [index, part] of cards.entries()) emit({ type: 'part.added', messageId, partIndex: result.parts.length + index, part });
      } catch (error) {
        log.error(error);
        if (safety) emit({ type: 'part.added', messageId, partIndex: result?.parts.length ?? 0, part: safety });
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
        reasoning_tokens: result.usage.reasoning ?? 0,
        cache_read_tokens: result.usage.cacheRead,
        cache_write_tokens: result.usage.cacheWrite,
        photo: photo !== undefined,
        duration_ms: clock.now().getTime() - startedAt.getTime(),
      });
      const { outcome } = result;
      emit(outcome.state === 'failed' ? { type: 'message.failed', messageId, notice: outcome.notice } : { type: 'message.completed', messageId, state: outcome.state });
    };

  const resent = async (userId: string, { conversationId, messageId }: SentRequest, now: Date): Promise<Answer> => {
    const found = await conversations.find(userId, conversationId);
    // Among the others: what became of its card depends on what came after it.
    const existing = found && currentCards(found, now).find((each) => each.messageId === messageId);
    if (!existing) throw new NotFoundError('Conversation not found.', 'conversation-not-found');
    return replay(conversationId, existing);
  };

  return async (caller: Caller, request: MessageRequest): Promise<Answer> => {
    const written = requestText(request);
    const { attachmentId } = request;
    if (!written && !attachmentId && !(request.choice && request.conversationId)) throw new ValidationError('This version answers text, suggestions, choices and photos only.', [{ pointer: '/text', detail: 'required' }]);
    if (attachmentId && !deps.photos) throw new ValidationError('Photos are not available in this environment.', [{ pointer: '/attachmentId', detail: 'not available' }]);
    // Read on every request: who left the family, or changed role, is treated as such right away (RN-IA-LIMITES-012).
    const member = await members.read(caller);
    if (!member) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    if (attachmentId && !maySendPhotos(member.role, deps.dependentPhotos)) throw new ForbiddenError('Only adults send photos.', 'adults-only');

    const now = clock.now();
    // Sent again: it takes nothing from the limits, and they do not hide an answer that already exists.
    const sent = await conversations.findSent(caller.userId, request.clientMessageId);
    if (sent) return resent(caller.userId, sent, now);
    const text = written ?? (await chosenText(caller.userId, request)) ?? '';
    const userMessageId = newId(now.getTime());
    const newMessageId = newId(now.getTime() + 1);
    // Before any refusal: from here on the photo is out of the store, whatever happens to the request (RN-IA-CONVERSA-018).
    const taken: TakenPhoto | undefined = attachmentId ? await deps.photos?.take(caller.userId, attachmentId) : undefined;
    const photo = taken?.bytes && photoOf(taken.bytes);
    const current = await availability.read(caller.userId, member);
    const safety = safetyNotice(text, request);
    const refusal = refusalNotice(current);
    if (refusal) {
      const answered = refused(newMessageId, safety, refusal, current.state);
      if (current.state !== 'limit_reached') return answered;
      return async (emit, log) => {
        await answered(emit, log);
        await usage.addFamilyUse(member, now, { microUsd: 0, cut: 'monthlyCap' }).catch(log.error);
        await usage.addSignal({ ...signalOf(caller, member, now, NO_SIGNALS), overCap: true }).catch(log.error);
      };
    }
    if (!deps.assistant) return refused(newMessageId, safety, NOTICES.unavailable, 'unavailable');
    if (!(await usage.takeRequest(caller.userId, now, quota))) return refused(newMessageId, safety, NOTICES.rate, 'rate');
    if (taken && !photo) return refused(newMessageId, safety, NOTICES.photo, 'photo');

    const limits = await deps.limits();
    const failed = request.conversationId && !taken ? attemptToReplace((await conversations.find(caller.userId, request.conversationId, 2))?.messages ?? [], text) : undefined;
    const messageId = failed?.answer.messageId ?? newMessageId;
    // Asked again in writing, a touch on a button is still the answer to its question.
    const choice = written ? failed?.request.choice : request.choice;
    const createdAt = now.toISOString();
    const conversationId = request.conversationId ?? newId(now.getTime());
    const message: Message = { messageId, role: 'assistant', createdAt, state: 'streaming', parts: [] };
    const started = await conversations.startTurn(caller.userId, {
      conversationId,
      ...(request.conversationId ? {} : { title: titleOf(text) || PHOTO_SENT[request.locale] }),
      clientMessageId: request.clientMessageId,
      messages: [
        { messageId: failed?.request.messageId ?? userMessageId, role: 'user', createdAt, state: 'complete', inputMode: request.inputMode ?? 'text', parts: [...(taken ? [{ type: 'attachment' as const, kind: 'image', state: taken.discarded ? 'discarded' : 'sent' }] : []), ...(text ? [{ type: 'text' as const, text }] : [])], ...(choice ? { choice } : {}) },
        message,
      ],
      now: createdAt,
      retainedAfter: retentionCutoff(now),
      busyUntil: new Date(now.getTime() + limits.durationMs + GRACE_MS).toISOString(),
    });
    switch (started.state) {
      case 'started':
        return answer({ caller, member, request, assistant: deps.assistant, limits, conversationId, message, text, photo });
      case 'busy':
        throw new ConflictError('Another request of this conversation is being answered.', 'request-in-progress');
      case 'missing':
        throw new NotFoundError('Conversation not found.', 'conversation-not-found');
      // Arrived twice at the same time.
      case 'duplicate':
        return resent(caller.userId, started, now);
    }
  };
};
