// Adaptador fake. O HTTP entra quando a API de auditoria do assistente for definida.

import type { AssistantActivitySummary, AssistantAuditGateway } from '../../domain/assistant-activity.ts';

export const SAMPLE_ACTIVITY: AssistantActivitySummary = { actionsCount: 320, rejectedCount: 7, confirmationsPendingCount: 2 };

export function createFakeAssistantAuditGateway(summary: AssistantActivitySummary = SAMPLE_ACTIVITY): AssistantAuditGateway {
  return { getActivitySummary: async () => summary };
}
