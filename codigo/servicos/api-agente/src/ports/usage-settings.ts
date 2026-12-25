import type { UsageSettings } from '../domain/usage-settings.ts';

/** Read on every request, so a change of the team is worth on the next one (RN-BKO-USOIA-004). */
export interface UsageSettingsReader {
  read(): Promise<UsageSettings>;
}
