// Local-only adapters of the assistant-monitoring module (ADR-0067): the Vite dev server (pnpm local:up) and the tests load this file;
// `vite build` (dev and prod artifacts) resolves it to `local-adapters.release.ts`, so the fake and its fictitious data
// never reach a published bundle.
import { createFakeAssistantAuditGateway } from '../adapters/outbound/fake-assistant-audit-gateway.ts';
import type { AssistantAuditGateway } from '../domain/assistant-activity.ts';

/** Fake gateway of the local build; `undefined` in the release build. */
export const localGateway: (() => AssistantAuditGateway) | undefined = createFakeAssistantAuditGateway;
