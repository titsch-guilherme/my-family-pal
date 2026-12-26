import AdminApproveActionRequest from '@mfp/contracts/backoffice/admin/commands/AdminApproveActionRequest.v1.json' with { type: 'json' };
import AdminChangeOperatorRoles from '@mfp/contracts/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json' with { type: 'json' };
import AdminDeactivateOperator from '@mfp/contracts/backoffice/admin/commands/AdminDeactivateOperator.v1.json' with { type: 'json' };
import AdminExportAuditLog from '@mfp/contracts/backoffice/admin/commands/AdminExportAuditLog.v1.json' with { type: 'json' };
import AdminInviteOperator from '@mfp/contracts/backoffice/admin/commands/AdminInviteOperator.v1.json' with { type: 'json' };
import AdminRemoveMyPasskey from '@mfp/contracts/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json' with { type: 'json' };
import AdminResetOperatorFactors from '@mfp/contracts/backoffice/admin/commands/AdminResetOperatorFactors.v1.json' with { type: 'json' };
import AdminRevokeConnectedClient from '@mfp/contracts/backoffice/admin/commands/AdminRevokeConnectedClient.v1.json' with { type: 'json' };
import AdminSignOutEverywhere from '@mfp/contracts/backoffice/admin/commands/AdminSignOutEverywhere.v1.json' with { type: 'json' };
import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import type { approveActionRequest } from '../../../application/action-requests.ts';
import type { exportAuditLog } from '../../../application/audit-log.ts';
import type { changeOperatorRoles, deactivateOperator, inviteOperator, resetOperatorFactors, signOutEverywhere } from '../../../application/commands.ts';
import type { revokeConnectedClient } from '../../../application/connected-clients.ts';
import type { removeMyPasskey } from '../../../application/passkeys.ts';

export interface CommandHandlers {
  readonly approveActionRequest: ReturnType<typeof approveActionRequest>;
  readonly invite: ReturnType<typeof inviteOperator>;
  readonly changeRoles: ReturnType<typeof changeOperatorRoles>;
  readonly deactivate: ReturnType<typeof deactivateOperator>;
  readonly removeMyPasskey: ReturnType<typeof removeMyPasskey>;
  readonly resetFactors: ReturnType<typeof resetOperatorFactors>;
  readonly signOut: ReturnType<typeof signOutEverywhere>;
  readonly revokeClient: ReturnType<typeof revokeConnectedClient>;
  readonly exportAuditLog: ReturnType<typeof exportAuditLog>;
}

const operator = (operatorId: string): AuditSubject => ({ target: { type: 'operator', id: operatorId } });
const named = ({ operatorId }: { readonly operatorId: string }): AuditSubject => operator(operatorId);

export const registerCommandRoutes = (admin: AdminApi, handlers: CommandHandlers): void => {
  // An invitation only knows its operator at the end; the trail is searched by target, also when it brings one back (DEC-1018).
  admin.command(AdminInviteOperator, handlers.invite, (_body, result) => (result ? operator(result.operatorId) : {}));
  admin.command(AdminChangeOperatorRoles, handlers.changeRoles, named);
  admin.command(AdminDeactivateOperator, handlers.deactivate, named);
  admin.command(AdminResetOperatorFactors, handlers.resetFactors, named);
  admin.command(AdminSignOutEverywhere, handlers.signOut);
  admin.command(AdminRemoveMyPasskey, handlers.removeMyPasskey);
  admin.command(AdminRevokeConnectedClient, handlers.revokeClient, ({ connectionId }) => ({ target: { type: 'client', id: connectionId } }));
  admin.command(AdminApproveActionRequest, handlers.approveActionRequest);
  // Of whom the file is about, when it is about someone.
  admin.command(AdminExportAuditLog, handlers.exportAuditLog, ({ filter }) => (filter.targetId ? { target: { type: 'audit', id: filter.targetId } } : {}));
};
