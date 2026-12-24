// Public API of the module: only the app (src/app) imports from here. It has no route: the app draws the access screens.
export { useActivityLog, useOperatorAccess, useSessionWatch } from './adapters/inbound/ui/use-operator-access.ts';
export { OperatorAccessProvider } from './di/operator-access-dependencies.tsx';
export type { Operator, OperatorRole } from './domain/operator.ts';
export type { OperatorAccess, OperatorDirectory } from './domain/operator-directory.ts';
