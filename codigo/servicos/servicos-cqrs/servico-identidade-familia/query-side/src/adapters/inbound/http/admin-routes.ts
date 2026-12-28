import AdminGetFamily from '@mfp/contracts/family/admin/queries/AdminGetFamily.v1.json' with { type: 'json' };
import AdminGetUser from '@mfp/contracts/family/admin/queries/AdminGetUser.v1.json' with { type: 'json' };
import AdminGetUserDataExport from '@mfp/contracts/family/admin/queries/AdminGetUserDataExport.v1.json' with { type: 'json' };
import AdminGetFamilyTimeline from '@mfp/contracts/family/admin/queries/AdminGetFamilyTimeline.v1.json' with { type: 'json' };
import AdminListMemberMcpAccess from '@mfp/contracts/family/admin/queries/AdminListMemberMcpAccess.v1.json' with { type: 'json' };
import AdminSearchAccounts from '@mfp/contracts/family/admin/queries/AdminSearchAccounts.v1.json' with { type: 'json' };
import type { AdminApi } from '@mfp/admin-kit';
import type { AdminDataExport } from '../../../application/admin-data-export.ts';
import type { AdminMcpAccess } from '../../../application/admin-mcp-access.ts';
import type { AdminRecords } from '../../../application/admin-records.ts';
import type { AdminSearch } from '../../../application/admin-search.ts';
import type { TimelineQuery } from '../../../application/timeline.ts';

export interface AdminQueryHandlers {
  readonly search: AdminSearch;
  readonly records: AdminRecords;
  readonly dataExport: AdminDataExport;
  readonly timeline: TimelineQuery;
  readonly mcpAccess: AdminMcpAccess;
}

/** The management queries of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminQueries = (admin: AdminApi, { search, records, dataExport, timeline, mcpAccess }: AdminQueryHandlers): void => {
  admin.query(AdminSearchAccounts, search, ({ term }) => ({ term }));
  admin.query(AdminGetUser, records.getUser, ({ userId }, user) => ({
    target: { type: 'user', id: userId, ...(user ? { label: user.name } : {}) },
    familyId: user?.family?.familyId,
  }));
  admin.query(AdminGetUserDataExport, dataExport, ({ exportId }) => ({ term: exportId }));
  admin.query(AdminGetFamily, records.getFamily, ({ familyId }, family) => ({
    target: { type: 'family', id: familyId, ...(family ? { label: family.name } : {}) },
    familyId,
  }));
  admin.query(AdminListMemberMcpAccess, mcpAccess, ({ memberId, userId }, found) => {
    const [member] = found?.items ?? [];
    if (!memberId && !userId) return {};
    const target = member ? { type: 'member' as const, id: member.memberId, label: member.memberName } : memberId ? { type: 'member' as const, id: memberId } : { type: 'user' as const, id: userId as string };
    return { target, familyId: member?.familyId };
  });
  admin.query(AdminGetFamilyTimeline, timeline, ({ familyId, userId }) => ({
    ...(familyId ? { target: { type: 'family', id: familyId }, familyId } : userId ? { target: { type: 'user', id: userId } } : {}),
  }));
};
