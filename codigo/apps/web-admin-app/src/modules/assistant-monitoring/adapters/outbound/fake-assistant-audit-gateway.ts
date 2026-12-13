// Fake adapter. HTTP comes when the assistant audit API is defined.

import type { AssistantActivitySummary, AssistantAuditGateway } from '../../domain/assistant-activity.ts';

export const SAMPLE_ACTIVITY: AssistantActivitySummary = { actionsCount: 320, rejectedCount: 7, confirmationsPendingCount: 2 };

export function createFakeAssistantAuditGateway(summary: AssistantActivitySummary = SAMPLE_ACTIVITY): AssistantAuditGateway {
  return { getActivitySummary: async () => summary };
}
