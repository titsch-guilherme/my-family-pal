// Registro estático dos módulos do backoffice: só o app (esta pasta) conhece todos os módulos (regra 4 do §3.3).

import { assertFeatureModule, type FeatureModule } from '@mfp/web-navigation/react';
import {
  ASSISTANT_MONITORING_ID,
  ASSISTANT_MONITORING_MOUNT,
  assistantMonitoringModule,
  assistantMonitoringNavEntry,
} from '../modules/assistant-monitoring/index.ts';
import { CATALOG_ID, CATALOG_MOUNT, catalogModule, catalogNavEntry } from '../modules/catalog/index.ts';
import {
  USERS_FAMILIES_ID,
  USERS_FAMILIES_MOUNT,
  usersFamiliesModule,
  usersFamiliesNavEntry,
} from '../modules/users-families/index.ts';

export type AdminModuleId = typeof USERS_FAMILIES_ID | typeof CATALOG_ID | typeof ASSISTANT_MONITORING_ID;

export interface AdminNavEntry {
  readonly id: string;
  readonly label: string;
  readonly to: string;
  readonly order: number;
}

export interface AdminModuleRegistration {
  readonly module: FeatureModule<AdminModuleId>;
  readonly nav: AdminNavEntry;
}

/** Montagens explícitas: `MODULE_MOUNTS` de @mfp/web-navigation descreve só os módulos do web-app. */
const register = (id: AdminModuleId, mount: string, value: FeatureModule<AdminModuleId>, nav: AdminNavEntry): AdminModuleRegistration => ({
  module: assertFeatureModule(value, { id, mounts: [mount] }),
  nav,
});

export const ADMIN_MODULES: readonly AdminModuleRegistration[] = [
  register(USERS_FAMILIES_ID, USERS_FAMILIES_MOUNT, usersFamiliesModule, usersFamiliesNavEntry),
  register(CATALOG_ID, CATALOG_MOUNT, catalogModule, catalogNavEntry),
  register(ASSISTANT_MONITORING_ID, ASSISTANT_MONITORING_MOUNT, assistantMonitoringModule, assistantMonitoringNavEntry),
];

export const ADMIN_HOME_PATH = usersFamiliesNavEntry.to;

export const adminNavEntries = (modules: readonly AdminModuleRegistration[] = ADMIN_MODULES): AdminNavEntry[] =>
  modules.map((m) => m.nav).sort((a, b) => a.order - b.order);
