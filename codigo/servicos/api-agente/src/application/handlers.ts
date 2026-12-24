import type { ConversationHandlers } from './conversations.ts';
import type { createAttachmentUploadHandler } from './create-attachment-upload.ts';
import type { getAssistantStartHandler } from './get-assistant-start.ts';
import type { listMyActionsHandler } from './list-my-actions.ts';
import type { rateMessageHandler } from './rate-message.ts';
import type { resolvePendingActionHandler } from './resolve-pending-action.ts';
import type { sendMessageHandler } from './send-message.ts';
import type { undoActionHandler } from './undo-action.ts';

/** Use cases the input adapter exposes. */
export interface Handlers {
  readonly getAssistantStart: ReturnType<typeof getAssistantStartHandler>;
  readonly createAttachmentUpload: ReturnType<typeof createAttachmentUploadHandler>;
  readonly conversations: ConversationHandlers;
  readonly listMyActions: ReturnType<typeof listMyActionsHandler>;
  readonly rateMessage: ReturnType<typeof rateMessageHandler>;
  readonly resolvePendingAction: ReturnType<typeof resolvePendingActionHandler>;
  readonly sendMessage: ReturnType<typeof sendMessageHandler>;
  readonly undoAction: ReturnType<typeof undoActionHandler>;
}
