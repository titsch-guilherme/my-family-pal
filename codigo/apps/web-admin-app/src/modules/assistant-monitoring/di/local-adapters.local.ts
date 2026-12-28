// Local-only adapters of the assistant-monitoring module (ADR-0067): the Vite dev server and the tests load this file;
// `vite build` resolves it to `local-adapters.release.ts`, so the fakes never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeAssistantSettings } from '../adapters/outbound/fake-assistant-settings.ts';
import { createFakeFamilyAssistant } from '../adapters/outbound/fake-family-assistant.ts';
import { createFakeMcpAccess } from '../adapters/outbound/fake-mcp-access.ts';
import { createFakeTeamControls } from '../adapters/outbound/fake-team-controls.ts';
import { createFakeUsageReport } from '../adapters/outbound/fake-usage-report.ts';
import type { TeamControls } from '../domain/controls.ts';
import type { FamilyAssistant } from '../domain/family-assistant.ts';
import type { McpAccess } from '../domain/mcp-access.ts';
import type { AssistantSettings } from '../domain/settings.ts';
import type { UsageReport } from '../domain/usage.ts';

export interface LocalAdapters {
  usage(): UsageReport;
  settings(): AssistantSettings;
  controls(): TeamControls;
  family(): FamilyAssistant;
  mcpAccess(): McpAccess;
}
const ADAPTERS: LocalAdapters = { usage: createFakeUsageReport, settings: createFakeAssistantSettings, controls: createFakeTeamControls, family: createFakeFamilyAssistant, mcpAccess: createFakeMcpAccess };

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);
