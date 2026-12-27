import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, type IdempotencyStore, type ServiceApp } from '@mfp/service-kit';
import { registerAdminCommands, registerAdminQueries } from '../adapters/inbound/http/admin/routes.ts';
import { listControls } from '../application/admin/controls-report.ts';
import { removeCapException, resumeAssistant, setCapException, suspendAssistant } from '../application/admin/team-controls.ts';
import { getUsage } from '../application/admin/usage-report.ts';
import { getUsageSettings, listSettingChanges, setMonthlyCap, setRequestLimits } from '../application/admin/usage-settings.ts';
import type { ControlsStore } from '../ports/admin/controls-store.ts';
import type { SettingsStore } from '../ports/admin/settings-store.ts';
import type { UsageLedger } from '../ports/admin/usage-ledger.ts';

export interface AdminContainer extends Omit<AdminApiOptions, 'slug' | 'major'> {
  readonly env: string;
  readonly version: string;
  readonly logLevel?: string | undefined;
  readonly pseudonymSecret?: string | undefined;
  readonly logStream?: { write(message: string): void };
  readonly settings: SettingsStore & IdempotencyStore;
  readonly usage: UsageLedger;
  readonly controls: ControlsStore;
}

/** The management operations of the assistant, for the operators of the backoffice (ADR-0061): apart from the app of the families. */
export const buildAdminApp = (container: AdminContainer, side: 'command' | 'query'): ServiceApp => {
  const { env, version, logLevel, pseudonymSecret, logStream, ...deps } = container;
  const app = createServiceApp({
    service: `api-agente-admin-${side}`,
    side,
    env,
    version,
    bodyLimit: 16 * 1024,
    authentication: 'own',
    ...(side === 'command' ? { idempotencyStore: deps.settings } : {}),
    ...(logLevel ? { logLevel } : {}),
    ...(pseudonymSecret ? { pseudonymSecret } : {}),
    ...(logStream ? { logStream } : {}),
  });
  const admin = createAdminApi(app, { ...deps, slug: 'agent', major: 1 });
  if (side === 'command')
    registerAdminCommands(admin, {
      setMonthlyCap: setMonthlyCap(deps),
      setRequestLimits: setRequestLimits(deps),
      setCapException: setCapException(deps),
      removeCapException: removeCapException(deps),
      suspend: suspendAssistant(deps),
      resume: resumeAssistant(deps),
    });
  else registerAdminQueries(admin, { getUsage: getUsage(deps), getUsageSettings: getUsageSettings(deps), listSettingChanges: listSettingChanges(deps), listControls: listControls(deps) });
  return app;
};
