import type { ConversationHandlers } from './conversations.ts';
import type { getAssistantStartHandler } from './get-assistant-start.ts';

/** Use cases the input adapter exposes. */
export interface Handlers {
  readonly getAssistantStart: ReturnType<typeof getAssistantStartHandler>;
  readonly conversations: ConversationHandlers;
}
