// Static registry of the backoffice modules: only the app (this folder) knows all the modules (rule 4 of §3.3).

import { assertFeatureModule, type FeatureModule } from '@mfp/web-navigation/react';
import {
  ASSISTANT_MONITORING_ID,
  ASSISTANT_MONITORING_MOUNT,
  assistantMonitoringModule,
  assistantMonitoringNavEntry,
} from '../modules/assistant-monitoring/index.ts';
import { AUDIT_ID, AUDIT_MOUNT, auditModule, auditNavEntry } from '../modules/audit/index.ts';
import {
  BATCHES_ID,
  BATCHES_MOUNT,
  batchesModule,
  batchesNavEntry,
  CATALOG_ID,
  CATALOG_MOUNT,
  catalogModule,
  catalogNavEntry,
} from '../modules/catalog/index.ts';
import {
  hasAnyRole,
  OPERATOR_ACCESS_ID,
  operatorAccessModule,
  OPERATORS_MOUNT,
  operatorsNavEntry,
  type Operator,
  type OperatorRole,
} from '../modules/operator-access/index.ts';
import {
  USERS_FAMILIES_ID,
  USERS_FAMILIES_MOUNT,
  usersFamiliesModule,
  usersFamiliesNavEntry,
} from '../modules/users-families/index.ts';

export type AdminModuleId = typeof USERS_FAMILIES_ID | typeof CATALOG_ID | typeof BATCHES_ID | typeof ASSISTANT_MONITORING_ID | typeof OPERATOR_ACCESS_ID | typeof AUDIT_ID;

export interface AdminNavEntry {
  readonly id: string;
  readonly to: string;
  readonly order: number;
  /** Menu label: key of the group `ops` of the catalog. */
  readonly label: 'search' | 'catalog' | 'batches' | 'assistantUsage' | 'operators' | 'auditTrail';
  /** Path of the 24×24 menu icon. */
  readonly icon: string;
  /** Roles that see the area (BKO-P-18; matrix in the README of the module 05). */
  readonly roles: readonly OperatorRole[];
}

export interface AdminModuleRegistration {
  readonly module: FeatureModule<AdminModuleId>;
  readonly nav: AdminNavEntry;
}

/** Explicit mounts: `MODULE_MOUNTS` from @mfp/web-navigation only describes the web-app modules. */
const register = (id: AdminModuleId, mount: string, value: FeatureModule<AdminModuleId>, nav: AdminNavEntry): AdminModuleRegistration => ({
  module: assertFeatureModule(value, { id, mounts: [mount] }),
  nav,
});

export const ADMIN_MODULES: readonly AdminModuleRegistration[] = [
  register(USERS_FAMILIES_ID, USERS_FAMILIES_MOUNT, usersFamiliesModule, {
    ...usersFamiliesNavEntry,
    label: 'search',
    icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
    roles: ['platform-admin', 'support', 'read-only'],
  }),
  register(CATALOG_ID, CATALOG_MOUNT, catalogModule, {
    ...catalogNavEntry,
    label: 'catalog',
    icon: 'M4 5h16M4 12h16M4 19h10',
    roles: ['platform-admin', 'support', 'catalog-curator', 'read-only'],
  }),
  register(BATCHES_ID, BATCHES_MOUNT, batchesModule, {
    ...batchesNavEntry,
    label: 'batches',
    icon: 'M4 7l8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4',
    roles: ['platform-admin', 'catalog-curator'],
  }),
  register(ASSISTANT_MONITORING_ID, ASSISTANT_MONITORING_MOUNT, assistantMonitoringModule, {
    ...assistantMonitoringNavEntry,
    label: 'assistantUsage',
    icon: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    roles: ['platform-admin', 'support', 'read-only'],
  }),
  register(AUDIT_ID, AUDIT_MOUNT, auditModule, {
    ...auditNavEntry,
    label: 'auditTrail',
    icon: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
    roles: ['platform-admin', 'support', 'catalog-curator', 'read-only'],
  }),
  register(OPERATOR_ACCESS_ID, OPERATORS_MOUNT, operatorAccessModule, {
    ...operatorsNavEntry,
    label: 'operators',
    icon: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z',
    roles: ['platform-admin'],
  }),
];

/** The areas the roles of the operator open, in menu order. */
export const adminNavEntries = (modules: readonly AdminModuleRegistration[], operator: Pick<Operator, 'roles'>): AdminNavEntry[] =>
  modules
    .map((m) => m.nav)
    .filter((entry) => hasAnyRole(operator, entry.roles))
    .sort((a, b) => a.order - b.order);
