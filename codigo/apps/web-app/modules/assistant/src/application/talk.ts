import type { AssistantGateway, AssistantRequest } from '../domain/assistant-gateway.ts';
import { answerInProgress, asked, cut, EMPTY_CONVERSATION, isAnswering, notSent, readAgain, received, type Conversation } from '../domain/conversation.ts';

export type AskRequest = Omit<AssistantRequest, 'conversationId'>;

/** One conversation on the screen: sends one request at a time and keeps what the person sees up to date. */
export interface Talk {
  readonly current: () => Conversation;
  readonly subscribe: (listener: () => void) => () => void;
  /** Ignored while an answer arrives (RF-IA-CONVERSA-011). */
  readonly ask: (request: AskRequest) => Promise<void>;
  /** Stops where it is. What had already started on the service ends there, and shows when it is read again. */
  readonly stop: () => Promise<void>;
  /** Reads the conversation from the service: what was really done (RF-IA-CONVERSA-013). */
  readonly reload: () => Promise<void>;
  /** Empty again. An answer still being written ends on the service, out of sight. */
  readonly restart: () => void;
}

export function createTalk(gateway: AssistantGateway, initial: Conversation = EMPTY_CONVERSATION): Talk {
  let conversation = initial;
  /** The answer arriving now. Whatever comes from an older one is ignored. */
  let live: AbortController | undefined;
  const listeners = new Set<() => void>();
  const set = (next: Conversation) => {
    conversation = next;
    for (const listener of listeners) listener();
  };
  const hangUp = () => {
    live?.abort();
    live = undefined;
  };

  return {
    current: () => conversation,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async ask(request) {
      if (isAnswering(conversation)) return;
      const mine = new AbortController();
      live = mine;
      const { conversationId } = conversation;
      set(asked(conversation, request.clientMessageId, request.text));
      let answered = false;
      try {
        for await (const event of gateway.send({ ...request, ...(conversationId ? { conversationId } : {}) }, { signal: mine.signal })) {
          if (live !== mine) return;
          answered = true;
          set(received(conversation, event));
        }
      } catch {
        // Handled below: for the person, a refused request and a lost connection differ only by what had arrived.
      }
      if (live !== mine) return;
      live = undefined;
      // With no event at all, the request can be sent again: the service answers the same id only once.
      if (!answered) set(notSent(conversation, request.clientMessageId));
      else if (isAnswering(conversation)) set(cut(conversation));
    },

    async stop() {
      const answer = answerInProgress(conversation);
      const { conversationId } = conversation;
      hangUp();
      set(cut(conversation));
      if (answer && conversationId) await gateway.stop(conversationId, answer.messageId).catch(() => undefined);
    },

    async reload() {
      const { conversationId } = conversation;
      if (!conversationId || live) return;
      const stored = await gateway.conversation(conversationId);
      // Something newer than what was read began meanwhile.
      if (!live && conversation.conversationId === conversationId) set(readAgain(conversation, stored));
    },

    restart() {
      hangUp();
      set(EMPTY_CONVERSATION);
    },
  };
}
