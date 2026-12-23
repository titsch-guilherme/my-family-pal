import type { AnswerEvent, Conversation } from './conversation.ts';

export interface AssistantStart {
  readonly availability: 'available' | 'limit_reached' | 'paused' | 'unavailable';
  readonly limitResetsOn?: string;
  readonly pausedUntil?: string;
  readonly actingAs: { readonly memberId: string; readonly displayName: string };
  /** Ids of the suggestions the role allows, in the order to show them (RN-IA-CONVERSA-007). */
  readonly suggestions: readonly string[];
}

export interface AssistantRequest {
  readonly conversationId?: string;
  /** Same id when sending again: the service answers the same request once. */
  readonly clientMessageId: string;
  readonly text: string;
  readonly suggestionId?: string;
  readonly locale: 'pt-BR' | 'en-US';
}

/** Outbound port of the assistant: the api-agente service. */
export interface AssistantGateway {
  start(options?: { readonly signal?: AbortSignal }): Promise<AssistantStart>;
  conversation(conversationId: string, options?: { readonly signal?: AbortSignal }): Promise<Conversation>;
  /** The answer as it arrives. Fails when the request is not accepted or the connection falls. */
  send(request: AssistantRequest, options?: { readonly signal?: AbortSignal }): AsyncIterable<AnswerEvent>;
  stop(conversationId: string, messageId: string): Promise<void>;
}
