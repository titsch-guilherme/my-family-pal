import type { ConversationHandlers } from './conversations.ts';
import type { getAssistantStartHandler } from './get-assistant-start.ts';
import type { resolvePendingActionHandler } from './resolve-pending-action.ts';
import type { sendMessageHandler } from './send-message.ts';

/** Use cases the input adapter exposes. */
export interface Handlers {
  readonly getAssistantStart: ReturnType<typeof getAssistantStartHandler>;
  readonly conversations: ConversationHandlers;
  readonly resolvePendingAction: ReturnType<typeof resolvePendingActionHandler>;
  readonly sendMessage: ReturnType<typeof sendMessageHandler>;
}
