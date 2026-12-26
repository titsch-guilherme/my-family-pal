// Public API of the module: only the app (src/app) imports from here. The app draws the access screens; the module, Operadores.
export { useActivityLog, useOperatorAccess, useSessionWatch } from './adapters/inbound/ui/use-operator-access.ts';
export { useActionRequest, useApproveAction } from './adapters/inbound/ui/use-action-request.ts';
export { useConnectedClients, useDisconnectAll, useDisconnectClient } from './adapters/inbound/ui/use-connected-clients.ts';
export { useAddPasskey, usePasskeys, useRemovePasskey } from './adapters/inbound/ui/use-passkeys.ts';
export { ConfirmDialog } from './adapters/inbound/ui/ConfirmDialog.tsx';
export { dateTimeText, momentText } from './adapters/inbound/ui/moment.ts';
export { OperatorAccessProvider } from './di/operator-access-dependencies.tsx';
export { roleNames } from './adapters/inbound/ui/texts.ts';
export { hasAnyRole, type Operator, type OperatorRole } from './domain/operator.ts';
export type { Passkey } from './domain/passkey.ts';
export type { ConnectedClient } from './domain/connected-client.ts';
export type { SharedEnd } from './domain/session-policy.ts';
export type { OperatorAccess, OperatorDirectory } from './domain/operator-directory.ts';
export { OPERATOR_ACCESS_ID, operatorAccessModule, OPERATORS_MOUNT, operatorsNavEntry } from './module.tsx';
