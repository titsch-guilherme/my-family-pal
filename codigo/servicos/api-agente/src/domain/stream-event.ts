import type { MessagePart } from './conversation.ts';
import type { NoticePart } from './notices.ts';

/** Events of `codigo/contratos/agent/stream/MessageStreamEvent.v1.json` this version sends (ADR-0056). */
export type StreamEvent =
  | { readonly type: 'message.started'; readonly conversationId: string; readonly messageId: string }
  | { readonly type: 'text.delta'; readonly messageId: string; readonly partIndex: number; readonly delta: string }
  | { readonly type: 'tool.started'; readonly messageId: string; readonly statusKey: string }
  | { readonly type: 'tool.finished'; readonly messageId: string; readonly state: 'done' | 'failed' }
  | { readonly type: 'part.added'; readonly messageId: string; readonly partIndex: number; readonly part: MessagePart }
  | { readonly type: 'message.completed'; readonly messageId: string; readonly state: 'complete' | 'interrupted' }
  | { readonly type: 'message.failed'; readonly messageId: string; readonly notice: NoticePart };

export type Emit = (event: StreamEvent) => void;
