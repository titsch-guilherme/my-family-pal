// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the assistant-monitoring module gets instead of
// the fake. Same exports, no simulated code.
import type { AssistantAuditGateway } from '../domain/assistant-activity.ts';

export const localGateway: (() => AssistantAuditGateway) | undefined = undefined;
