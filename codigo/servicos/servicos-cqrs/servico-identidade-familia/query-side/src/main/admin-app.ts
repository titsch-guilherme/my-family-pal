import { createAdminApi, type AdminApiOptions, type AuditReader } from '@mfp/admin-kit';
import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import type { ExportFiles } from '@mfp/service-kit/data-export';
import { registerAdminQueries } from '../adapters/inbound/http/admin-routes.ts';
import { createAdminDataExport } from '../application/admin-data-export.ts';
import { createAdminMcpAccess } from '../application/admin-mcp-access.ts';
import { createAdminRecords, type Device } from '../application/admin-records.ts';
import { createAdminSearch } from '../application/admin-search.ts';
import { createTimelineQuery } from '../application/timeline.ts';
import type { AccountDirectory } from '../ports/read-model.ts';
import type { TimelineStore } from '../ports/timeline.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface AdminContainer {
  readonly config: Pick<Config, 'env' | 'version' | 'logLevel' | 'pseudonymSecret'>;
  readonly directory: AccountDirectory;
  readonly exports: ExportFiles;
  /** Kind of device of each app client of the families' user pool. */
  readonly devices: Readonly<Record<string, Device>>;
  readonly timeline: TimelineStore;
  /** What the operators did to a family, from the trail they all write. */
  readonly trail: AuditReader;
  readonly admin: Omit<AdminApiOptions, 'slug' | 'major'>;
}

/** App of the operators, apart from the families' one: another sign-in, another function (ADR-0061). */
export const buildAdminApp = ({ config, directory, exports, devices, timeline, trail, admin }: AdminContainer, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: `${SERVICE_NAME}-admin-query`,
    side: 'query',
    env: config.env,
    version: config.version,
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerAdminQueries(createAdminApi(app, { slug: SERVICE_SLUG, major: API_MAJOR, ...admin }), {
    search: createAdminSearch(directory),
    records: createAdminRecords(directory, admin.clock, devices),
    dataExport: createAdminDataExport(exports, admin.clock),
    mcpAccess: createAdminMcpAccess(directory),
    timeline: createTimelineQuery({ directory, timeline, trail, clock: admin.clock, devices }),
  });
  return app;
};
