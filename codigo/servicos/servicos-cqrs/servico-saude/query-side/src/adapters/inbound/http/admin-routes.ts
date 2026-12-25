import type { AdminApi, AdminContract, AuditSubject } from '@mfp/admin-kit';
import type { Session } from '@mfp/admin-kit/core';
import AdminGetGoal from '@mfp/contracts/health/admin/queries/AdminGetGoal.v1.json' with { type: 'json' };
import AdminGetMemberData from '@mfp/contracts/health/admin/queries/AdminGetMemberData.v1.json' with { type: 'json' };
import AdminGetProgressHistory from '@mfp/contracts/health/admin/queries/AdminGetProgressHistory.v1.json' with { type: 'json' };
import AdminGetWorkout from '@mfp/contracts/health/admin/queries/AdminGetWorkout.v1.json' with { type: 'json' };
import AdminGetWorkoutPlan from '@mfp/contracts/health/admin/queries/AdminGetWorkoutPlan.v1.json' with { type: 'json' };
import AdminListBodyAssessments from '@mfp/contracts/health/admin/queries/AdminListBodyAssessments.v1.json' with { type: 'json' };
import AdminListGoals from '@mfp/contracts/health/admin/queries/AdminListGoals.v1.json' with { type: 'json' };
import AdminListWorkouts from '@mfp/contracts/health/admin/queries/AdminListWorkouts.v1.json' with { type: 'json' };
import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import type { AdminQueries } from '../../../application/admin-queries.ts';
import type { MemberData, MemberDataQuery } from '../../../application/member-data.ts';
import type { Caller } from '../../../application/queries.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';
import type { Viewer } from '../../../domain/reveal.ts';
import { localeOf } from './routes.ts';

export type AdminQueryHandlers = AdminQueries & { readonly memberData: MemberData };

/** Roles that may see sensitive data (matrix in the README of the module 05). */
const REVEALS: ReadonlySet<string> = new Set(['platform-admin', 'support']);

const viewerOf = ({ operator }: Session): Viewer => ({ operatorId: operator.operatorId, mayReveal: operator.roles.some((role) => REVEALS.has(role)) });

const callerOf = ({ actor, headers }: FastifyRequest): Caller => {
  if (!actor) throw new UnauthorizedError();
  return { actor, locale: localeOf(headers['accept-language']), timeZone: timeZoneOf(headers['x-time-zone']) };
};

interface OfMember {
  readonly familyId: string;
  readonly memberId: string;
}

const ofMember = ({ familyId, memberId }: OfMember): AuditSubject => ({ target: { type: 'member', id: memberId }, familyId });

/** The query only names the workout or the goal: whose it is comes with the answer, also while it is hidden. */
const ofOwner = ({ familyId }: { readonly familyId: string }, result?: object): AuditSubject => {
  const { memberId, reveal } = (result ?? {}) as { readonly memberId?: string; readonly reveal?: { readonly memberId: string } };
  const id = memberId ?? reveal?.memberId;
  return { target: id === undefined ? { type: 'family', id: familyId } : { type: 'member', id }, familyId };
};

/** The management queries of the service (ADR-0061). The last argument is what the trail says each one was about. */
export const registerAdminQueries = (admin: AdminApi, handlers: AdminQueryHandlers): void => {
  const query = <Q, R extends object>(contract: AdminContract, handle: (caller: Caller, q: Q, viewer: Viewer) => Promise<R>, subjectOf: (q: Q, result?: R) => AuditSubject) =>
    admin.query(contract, (q: Q, session, request) => handle(callerOf(request), q, viewerOf(session)), subjectOf);
  query(AdminListWorkouts, handlers.listWorkouts, ofMember);
  query(AdminGetWorkout, handlers.getWorkout, ofOwner);
  query(AdminGetWorkoutPlan, handlers.getWorkoutPlan, ofMember);
  query(AdminListGoals, handlers.listGoals, ofMember);
  query(AdminGetGoal, handlers.getGoal, ofOwner);
  query(AdminGetProgressHistory, handlers.getProgressHistory, ofMember);
  query(AdminListBodyAssessments, handlers.listBodyAssessments, ofMember);
  query(AdminGetMemberData, ({ timeZone }, q: Omit<MemberDataQuery, 'viewer' | 'timeZone'>, viewer) => handlers.memberData({ ...q, viewer, timeZone }), ofMember);
};
