import type { FeatureModule } from '@mfp/web-navigation/react';
import { OperatorsPage } from './adapters/inbound/ui/OperatorsPage.tsx';

export const OPERATOR_ACCESS_ID = 'operator-access';
export const OPERATORS_MOUNT = 'operators';

/** `navItems` stays empty: `NavItem.moduleId` is restricted to the web-app ids; the backoffice menu uses `navEntry`. */
export const operatorAccessModule: FeatureModule<typeof OPERATOR_ACCESS_ID> = {
  id: OPERATOR_ACCESS_ID,
  title: 'Operadores',
  routes: [{ path: OPERATORS_MOUNT, children: [{ index: true, element: <OperatorsPage /> }] }],
  navItems: [],
};

export const operatorsNavEntry = { id: OPERATOR_ACCESS_ID, to: `/${OPERATORS_MOUNT}`, order: 60 } as const;
