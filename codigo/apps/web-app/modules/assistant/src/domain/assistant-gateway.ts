import type { AnswerEvent, Choice, Conversation, Decision, Feedback, Resolution, UndoResult } from './conversation.ts';
import type { SessionContext } from './workout.ts';

export interface AssistantStart {
  readonly availability: 'available' | 'limit_reached' | 'paused' | 'unavailable';
  readonly limitResetsOn?: string;
  readonly pausedUntil?: string;
  readonly actingAs: { readonly memberId: string; readonly displayName: string };
  /** Ids of the suggestions the role allows, in the order to show them (RN-IA-CONVERSA-007). */
  readonly suggestions: readonly string[];
  /** Whether this person can send photos in this environment (RN-IA-CONVERSA-018). */
  readonly photoInput: boolean;
}

export interface ConversationSummary {
  readonly conversationId: string;
  readonly title: string;
  /** Instant of the last message. */
  readonly updatedAt: string;
}

/** Something the assistant did, tried or was refused on behalf of the person, or about one of their dependents. */
export interface AssistantAction {
  readonly actionId: string;
  readonly occurredAt: string;
  /** Built by the service, without health values (RF-IA-LIMITES-013). */
  readonly summary: string;
  readonly outcome: 'done' | 'declined' | 'failed' | 'cancelled';
  readonly confirmation: 'none' | 'confirmed' | 'proposal';
  /** Whom it was about, when not the person. */
  readonly target?: { readonly displayName: string };
  /** Who asked, when not the person. */
  readonly requestedBy?: string;
  /** The AI app that asked, over MCP (RF-IA-MCP-006). */
  readonly client?: { readonly name: string };
  readonly undone?: boolean;
}

/** An AI app connected to the account of the person over MCP. */
export interface McpClient {
  readonly connectionId: string;
  readonly name: string;
  readonly connectedAt: string;
  /** Missing until its first call. */
  readonly lastUsedAt?: string;
}

/** An AI app the person has not allowed yet (RF-IA-MCP-010). Its name is what the app says of itself. */
export interface McpRequest {
  readonly connectionId: string;
  readonly name: string;
  /** Where its sign-in goes back to. Missing: an app on the device of the person. */
  readonly site?: string;
  readonly requestedAt: string;
  /** Works without permission until then. Missing or past: it stopped, and waits for the person. */
  readonly worksUntil?: string;
}

/** What the person may do with other AI apps (RF-IA-MCP-002, -003, -007, -010). Whoever was not granted learns nothing else. */
export type McpAccess =
  | { readonly access: 'not_granted' }
  | {
      readonly access: 'granted';
      readonly serverUrl: string;
      /** To be accepted when `acceptedVersion` is missing or behind `currentVersion`. */
      readonly notice: { readonly currentVersion: number; readonly acceptedVersion?: number; readonly acceptedAt?: string };
      readonly clients: readonly McpClient[];
      /** Missing when nothing waits for the person. */
      readonly requests?: readonly McpRequest[];
    };

export interface AssistantRequest {
  readonly conversationId?: string;
  /** Same id when sending again: the service answers the same request once. */
  readonly clientMessageId: string;
  /** Empty only with a photo. */
  readonly text: string;
  /** Already reduced on the device, without metadata. Sent each time the request is: the service deletes it once read. */
  readonly photo?: Blob;
  /** The text came from the dictation, reviewed by the person. No audio is ever sent (ADR-0064). */
  readonly dictated?: boolean;
  readonly suggestionId?: string;
  /** The touch on a button: `text` is what it says, and only shows on the screen. */
  readonly choice?: Choice;
  readonly locale: 'pt-BR' | 'en-US';
  /** What is on the workout panel, only in the workout mode (ADR-0065). */
  readonly sessionContext?: SessionContext;
}

/** An invite to be sent by the person. */
export interface SharedInvite {
  readonly url: string;
  readonly name: string;
  /** `link`: to join the account of a dependent to the profile they already have. */
  readonly type: 'join' | 'link';
  readonly expiresAt: string;
}

/** The person has no family, or was removed from it: the assistant is not for them (RF-IA-CONVERSA-001). */
export class NotInFamilyError extends Error {
  override readonly name = 'NotInFamilyError';
}

/** The person deleted the conversation, here or on another device, or its 90 days are over (RF-IA-CONVERSA-009). */
export class ConversationGoneError extends Error {
  override readonly name = 'ConversationGoneError';
}

/** Outbound port of the assistant: the api-agente service. */
export interface AssistantGateway {
  /** Fails with `NotInFamilyError` for who is in no family. */
  start(options?: { readonly signal?: AbortSignal }): Promise<AssistantStart>;
  /** Fails with `ConversationGoneError` when the service no longer keeps it. */
  conversation(conversationId: string, options?: { readonly signal?: AbortSignal }): Promise<Conversation>;
  /** Every conversation of the person, newest first (RF-IA-CONVERSA-009). */
  conversations(options?: { readonly signal?: AbortSignal }): Promise<readonly ConversationSummary[]>;
  /** What the assistant did in the last 90 days, newest first (RF-IA-LIMITES-013). */
  actions(options?: { readonly signal?: AbortSignal }): Promise<readonly AssistantAction[]>;
  deleteConversation(conversationId: string): Promise<void>;
  deleteAllConversations(): Promise<void>;
  /** The answer as it arrives. Fails when the request is not accepted or the connection falls, with `ConversationGoneError` as above. */
  send(
    request: AssistantRequest,
    options?: {
      readonly signal?: AbortSignal;
      /** The photo is up and the request goes out: until here the service has heard nothing, and nothing after an abort. */
      readonly onUploaded?: () => void;
    },
  ): AsyncIterable<AnswerEvent>;
  /** The touch on a confirmation card. Safe to repeat: the service carries out an action only once. */
  decide(pendingActionId: string, decision: Decision): Promise<Resolution>;
  /** The touch on "Desfazer" (RF-IA-CONVERSA-005). Safe to repeat. Fails when no answer came back. */
  undo(actionId: string): Promise<UndoResult>;
  /** What the person says of an answer (RF-IA-CONVERSA-017). The last one counts. */
  rate(conversationId: string, messageId: string, feedback: Feedback): Promise<void>;
  stop(conversationId: string, messageId: string): Promise<void>;
  /** The invite as it is now, from the family service. Fails when it is no longer open. Never kept: the link lets someone in. */
  invite(inviteId: string): Promise<SharedInvite>;
  /** From the family service, like the commands below. After one of them, waits until the answer has the change. */
  mcpAccess(options?: { readonly signal?: AbortSignal }): Promise<McpAccess>;
  /** The version of the text that was on the screen. Goes with the time zone of the device: it is what "today" means over MCP (DEC-2452). */
  acceptMcpNotice(noticeVersion: number): Promise<void>;
  /** Also disconnects every AI app of the person. */
  withdrawMcpNotice(): Promise<void>;
  disconnectMcpClient(connectionId: string): Promise<void>;
  allowMcpClient(connectionId: string): Promise<void>;
  /** Also ends its connection. */
  refuseMcpClient(connectionId: string): Promise<void>;
}
