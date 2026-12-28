import AdminBlockFamily from '@mfp/contracts/family/admin/commands/AdminBlockFamily.v1.json' with { type: 'json' };
import AdminBlockUser from '@mfp/contracts/family/admin/commands/AdminBlockUser.v1.json' with { type: 'json' };
import AdminDeleteUserAccount from '@mfp/contracts/family/admin/commands/AdminDeleteUserAccount.v1.json' with { type: 'json' };
import AdminDemoteMember from '@mfp/contracts/family/admin/commands/AdminDemoteMember.v1.json' with { type: 'json' };
import AdminEndUserSessions from '@mfp/contracts/family/admin/commands/AdminEndUserSessions.v1.json' with { type: 'json' };
import AdminExportUserData from '@mfp/contracts/family/admin/commands/AdminExportUserData.v1.json' with { type: 'json' };
import AdminGrantMemberMcpAccess from '@mfp/contracts/family/admin/commands/AdminGrantMemberMcpAccess.v1.json' with { type: 'json' };
import AdminPromoteMember from '@mfp/contracts/family/admin/commands/AdminPromoteMember.v1.json' with { type: 'json' };
import AdminRemoveMember from '@mfp/contracts/family/admin/commands/AdminRemoveMember.v1.json' with { type: 'json' };
import AdminRevealSensitiveData from '@mfp/contracts/family/admin/commands/AdminRevealSensitiveData.v1.json' with { type: 'json' };
import AdminRevokeInvite from '@mfp/contracts/family/admin/commands/AdminRevokeInvite.v1.json' with { type: 'json' };
import AdminRevokeMemberMcpAccess from '@mfp/contracts/family/admin/commands/AdminRevokeMemberMcpAccess.v1.json' with { type: 'json' };
import AdminUnblockFamily from '@mfp/contracts/family/admin/commands/AdminUnblockFamily.v1.json' with { type: 'json' };
import AdminUnblockUser from '@mfp/contracts/family/admin/commands/AdminUnblockUser.v1.json' with { type: 'json' };
import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import type { AdminActions, FamilyBody, MemberBody, UserBody } from '../../../application/admin-actions.ts';
import type { createRevealSensitiveData } from '../../../application/reveal-sensitive-data.ts';

export interface AdminCommandHandlers {
  readonly actions: AdminActions;
  readonly revealSensitiveData: ReturnType<typeof createRevealSensitiveData>;
}

const aboutUser = ({ userId }: UserBody): AuditSubject => ({ target: { type: 'user', id: userId } });
const aboutFamily = ({ familyId }: FamilyBody): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });
const aboutMember = ({ familyId, memberId }: MemberBody): AuditSubject => ({ target: { type: 'member', id: memberId }, familyId });

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, { actions, revealSensitiveData }: AdminCommandHandlers): void => {
  admin.command(AdminRevealSensitiveData, revealSensitiveData, aboutMember);
  admin.command(AdminBlockUser, actions.blockUser, aboutUser);
  admin.command(AdminUnblockUser, actions.unblockUser, aboutUser);
  admin.command(AdminEndUserSessions, actions.endUserSessions, aboutUser);
  admin.command(AdminBlockFamily, actions.blockFamily, aboutFamily);
  admin.command(AdminUnblockFamily, actions.unblockFamily, aboutFamily);
  admin.command(AdminRevokeInvite, actions.revokeInvite, aboutFamily);
  admin.command(AdminPromoteMember, actions.promoteMember, aboutMember);
  admin.command(AdminDemoteMember, actions.demoteMember, aboutMember);
  admin.command(AdminRemoveMember, actions.removeMember, aboutMember);
  admin.command(AdminGrantMemberMcpAccess, actions.grantMemberMcpAccess, aboutMember);
  admin.command(AdminRevokeMemberMcpAccess, actions.revokeMemberMcpAccess, aboutMember);
  admin.command(AdminDeleteUserAccount, actions.deleteUserAccount, aboutUser);
  admin.command(AdminExportUserData, actions.exportUserData, aboutUser);
};
