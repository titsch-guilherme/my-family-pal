// Release twin of `local-adapters.local.ts` (ADR-0067): the published builds only talk to the management API.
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

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;
