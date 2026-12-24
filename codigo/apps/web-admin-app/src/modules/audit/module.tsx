import type { FeatureModule } from '@mfp/web-navigation/react';
import { AuditPage } from './adapters/inbound/ui/AuditPage.tsx';

export const AUDIT_ID = 'audit';
export const AUDIT_MOUNT = 'audit';

/** `navItems` stays empty: `NavItem.moduleId` is restricted to the web-app ids; the backoffice menu uses `navEntry`. */
export const auditModule: FeatureModule<typeof AUDIT_ID> = {
  id: AUDIT_ID,
  title: 'Trilha',
  routes: [{ path: AUDIT_MOUNT, children: [{ index: true, element: <AuditPage /> }] }],
  navItems: [],
};

export const auditNavEntry = { id: AUDIT_ID, to: `/${AUDIT_MOUNT}`, order: 50 } as const;
