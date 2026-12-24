// Release twin of `local-adapters.local.ts` (ADR-0067): the published builds only talk to the management API.
import type { AssistantSettings } from '../domain/settings.ts';
import type { UsageReport } from '../domain/usage.ts';

export interface LocalAdapters {
  usage(): UsageReport;
  settings(): AssistantSettings;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;
