import AdminGetMemberData from '@mfp/contracts/nutrition/admin/queries/AdminGetMemberData.v1.json' with { type: 'json' };
import type { AdminApi } from '@mfp/admin-kit';
import type { MemberData } from '../../../application/member-data.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';

/** Roles that may see sensitive data (matrix in the README of the module 05). */
const REVEALS: ReadonlySet<string> = new Set(['platform-admin', 'support']);

/** The management queries of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminQueries = (admin: AdminApi, { memberData }: { readonly memberData: MemberData }): void => {
  admin.query(
    AdminGetMemberData,
    ({ familyId, memberId }: { readonly familyId: string; readonly memberId: string }, { operator }, request) =>
      memberData({
        familyId,
        memberId,
        viewer: { operatorId: operator.operatorId, mayReveal: operator.roles.some((role) => REVEALS.has(role)) },
        timeZone: timeZoneOf(request.headers['x-time-zone']),
      }),
    ({ familyId, memberId }) => ({ target: { type: 'member', id: memberId }, familyId }),
  );
};
