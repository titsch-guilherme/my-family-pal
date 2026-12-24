import { ConversationGoneError, type AssistantGateway, type AssistantRequest } from '../domain/assistant-gateway.ts';
import { answerInProgress, asked, cut, cutId, decided, EMPTY_CONVERSATION, forgotten, gone, isAnswering, isBusy, notSent, rated, readAgain, received, undoing, undone, workoutDone, type Conversation, type Decision, type Feedback, type Rating, type Resolution, type UndoResult } from '../domain/conversation.ts';
import type { WorkoutSummary } from '../domain/workout.ts';

export type AskRequest = Omit<AssistantRequest, 'conversationId'>;

/** One conversation on the screen: sends one request at a time and keeps what the person sees up to date. */
export interface Talk {
  readonly current: () => Conversation;
  readonly subscribe: (listener: () => void) => () => void;
  /** Ignored while an answer arrives (RF-IA-CONVERSA-011). */
  readonly ask: (request: AskRequest) => Promise<void>;
  /** Stops where it is. What had already started on the service ends there, and shows when it is read again. */
  readonly stop: () => Promise<void>;
  /** The touch on a card. A second one is ignored while the first is on its way (RF-IA-LIMITES-005). */
  readonly decide: (pendingActionId: string, decision: Decision) => Promise<void>;
  /** The touch on "Desfazer" (RF-IA-CONVERSA-005). */
  readonly undo: (actionId: string) => Promise<void>;
  /** What the person says of an answer (RF-IA-CONVERSA-017). It shows right away, and goes back when it does not arrive. */
  readonly rate: (messageId: string, feedback: Feedback) => Promise<void>;
  /** Reads the conversation from the service: what was really done (RF-IA-CONVERSA-013). */
  readonly reload: () => Promise<void>;
  /** Goes on with a conversation of the history (RF-IA-CONVERSA-009). Fails when it cannot be read. */
  readonly resume: (conversationId: string) => Promise<void>;
  /** Shows the workout just saved on the panel. */
  readonly workoutDone: (summary: WorkoutSummary) => void;
  /** Empty again. An answer still being written ends on the service, out of sight. */
  readonly restart: () => void;
}

export function createTalk(gateway: AssistantGateway, initial: Conversation = EMPTY_CONVERSATION): Talk {
  let conversation = initial;
  /** The answer arriving now. Whatever comes from an older one is ignored. */
  let live: AbortController | undefined;
  /** Stopped before the service said which answer it is: heard only until then, to stop it there too. */
  let stopping: AbortController | undefined;
  /** The request whose photo is still going up: the service has not heard of it. */
  let uploading: string | undefined;
  /** One at a time, in the order of the touches: the last one is what counts. */
  let rating: Promise<void> = Promise.resolve();
  /** By answer: the ratings still on their way, and the last one the service took. */
  const unrated = new Map<string, { onTheWay: number; taken: Rating | undefined }>();
  const listeners = new Set<() => void>();
  const set = (next: Conversation) => {
    conversation = next;
    for (const listener of listeners) listener();
  };
  const hangUp = () => {
    live?.abort();
    live = undefined;
    uploading = undefined;
  };

  return {
    current: () => conversation,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async ask(request) {
      if (isBusy(conversation)) return;
      const mine = new AbortController();
      live = mine;
      const { conversationId } = conversation;
      set(asked(conversation, request));
      uploading = request.photo && request.clientMessageId;
      let answered = false;
      let failure: unknown;
      try {
        for await (const event of gateway.send({ ...request, ...(conversationId ? { conversationId } : {}) }, { signal: mine.signal, onUploaded: () => (uploading = undefined) })) {
          if (stopping === mine && event.type === 'message.started') {
            stopping = undefined;
            // Nothing else was asked meanwhile: what the service did in a new conversation can then be read.
            if (!live && conversation.messages.at(-1)?.messageId === cutId(request.clientMessageId)) set({ ...conversation, conversationId: event.conversationId });
            await gateway.stop(event.conversationId, event.messageId).catch(() => undefined);
            mine.abort();
          }
          if (live !== mine) return;
          answered = true;
          set(received(conversation, event));
        }
      } catch (error) {
        failure = error;
        // Handled below: for the person, a refused request and a lost connection differ only by what had arrived.
      }
      if (live !== mine) return;
      live = undefined;
      uploading = undefined;
      // With no event at all, the request can be sent again: the service answers the same id only once.
      if (!answered) {
        const unsent = notSent(conversation, request.clientMessageId);
        if (!(failure instanceof ConversationGoneError)) set(unsent);
        // Refused even as a new conversation: the service had it before, and will never answer it again.
        else set(conversationId ? gone(unsent) : forgotten(conversation, request.clientMessageId));
      }
      else if (isAnswering(conversation)) set(cut(conversation));
    },

    async stop() {
      const answer = answerInProgress(conversation);
      const { conversationId } = conversation;
      // Only the photo was on its way: nothing was asked, and the message stays to be sent again.
      if (uploading) {
        const unsent = notSent(conversation, uploading);
        hangUp();
        set(unsent);
        return;
      }
      if (answer) hangUp();
      else {
        stopping = live;
        live = undefined;
      }
      set(cut(conversation));
      if (answer && conversationId) await gateway.stop(conversationId, answer.messageId).catch(() => undefined);
    },

    async decide(pendingActionId, decision) {
      if (isBusy(conversation)) return;
      const { conversationId } = conversation;
      set({ ...conversation, deciding: pendingActionId });
      const resolution = await gateway.decide(pendingActionId, decision).catch((): Resolution => undefined);
      if (conversation.conversationId === conversationId && conversation.deciding === pendingActionId) set(decided(conversation, resolution));
    },

    async undo(actionId) {
      if (isBusy(conversation)) return;
      const { conversationId } = conversation;
      set(undoing(conversation, actionId));
      const result = await gateway.undo(actionId).catch((): UndoResult => undefined);
      if (conversation.conversationId === conversationId && conversation.undoing === actionId) set(undone(conversation, result));
    },

    rate(messageId, feedback) {
      const { conversationId } = conversation;
      if (!conversationId) return Promise.resolve();
      const waiting = unrated.get(messageId) ?? { onTheWay: 0, taken: conversation.messages.find((message) => message.messageId === messageId)?.rating };
      waiting.onTheWay += 1;
      unrated.set(messageId, waiting);
      set(rated(conversation, messageId, feedback.rating));
      rating = rating
        .then(() => gateway.rate(conversationId, messageId, feedback))
        .then(
          () => {
            waiting.taken = feedback.rating;
            return true;
          },
          () => false,
        )
        .then((arrived) => {
          waiting.onTheWay -= 1;
          // A newer touch is on its way: it is the one that counts.
          if (waiting.onTheWay > 0) return;
          unrated.delete(messageId);
          if (!arrived && conversation.conversationId === conversationId) set({ ...rated(conversation, messageId, waiting.taken), notRated: messageId });
        });
      return rating;
    },

    async reload() {
      const { conversationId } = conversation;
      if (!conversationId || live || conversation.deciding || conversation.undoing) return;
      const stored = await gateway.conversation(conversationId).catch((error: unknown) => {
        if (error instanceof ConversationGoneError) return undefined;
        throw error;
      });
      // Something newer than what was read began meanwhile.
      if (live || conversation.deciding || conversation.undoing || conversation.conversationId !== conversationId) return;
      set(stored ? readAgain(conversation, stored) : gone(conversation));
    },

    async resume(conversationId) {
      const stored = await gateway.conversation(conversationId);
      hangUp();
      // Its last answer may still be being written: it is read again until it ends.
      set(stored.messages.some((message) => message.state === 'streaming') ? cut(stored) : stored);
    },

    workoutDone: (summary) => set(workoutDone(conversation, summary)),

    restart() {
      hangUp();
      set(EMPTY_CONVERSATION);
    },
  };
}
