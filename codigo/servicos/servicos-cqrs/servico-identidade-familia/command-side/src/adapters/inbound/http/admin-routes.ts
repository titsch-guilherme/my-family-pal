import AdminBlockFamily from '@mfp/contracts/family/admin/commands/AdminBlockFamily.v1.json' with { type: 'json' };
import AdminBlockUser from '@mfp/contracts/family/admin/commands/AdminBlockUser.v1.json' with { type: 'json' };
import AdminEndUserSessions from '@mfp/contracts/family/admin/commands/AdminEndUserSessions.v1.json' with { type: 'json' };
import AdminUnblockFamily from '@mfp/contracts/family/admin/commands/AdminUnblockFamily.v1.json' with { type: 'json' };
import AdminUnblockUser from '@mfp/contracts/family/admin/commands/AdminUnblockUser.v1.json' with { type: 'json' };
import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import type { AdminActions, FamilyBody, UserBody } from '../../../application/admin-actions.ts';

const aboutUser = ({ userId }: UserBody): AuditSubject => ({ target: { type: 'user', id: userId } });
const aboutFamily = ({ familyId }: FamilyBody): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, actions: AdminActions): void => {
  admin.command(AdminBlockUser, actions.blockUser, aboutUser);
  admin.command(AdminUnblockUser, actions.unblockUser, aboutUser);
  admin.command(AdminEndUserSessions, actions.endUserSessions, aboutUser);
  admin.command(AdminBlockFamily, actions.blockFamily, aboutFamily);
  admin.command(AdminUnblockFamily, actions.unblockFamily, aboutFamily);
};
