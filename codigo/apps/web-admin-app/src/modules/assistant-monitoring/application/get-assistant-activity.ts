import type { AssistantActivitySummary, AssistantAuditGateway } from '../domain/assistant-activity.ts';

export type GetAssistantActivity = (options?: { readonly signal?: AbortSignal }) => Promise<AssistantActivitySummary>;

export function createGetAssistantActivity(deps: { readonly gateway: AssistantAuditGateway }): GetAssistantActivity {
  return (options) => deps.gateway.getActivitySummary(options);
}
