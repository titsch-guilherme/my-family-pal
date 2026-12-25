// QRY-AdminGetMemberData (RF-BKO-VISAO-004): what a member has in this module, for the family record of the backoffice.
// Read only, in short. Everything here is health data, so nothing is read before the reveal.

import { NotFoundError } from '@mfp/service-kit/errors';
import { familyMember } from '../domain/access.ts';
import { compareInstants, localDateOf } from '../domain/local-date.ts';
import type { Plan } from '../domain/model.ts';
import { isOpen, type Viewer } from '../domain/reveal.ts';
import { byAssessmentRecency, goalProgress } from '../domain/views.ts';
import type { Clock, ReadModelRepository } from '../ports/read-model.ts';

export interface MemberDataQuery {
  readonly familyId: string;
  readonly memberId: string;
  readonly viewer: Viewer;
  /** Of who asks: the date of the last session. */
  readonly timeZone: string;
}

const KEYS = ['workoutPlan', 'workouts', 'recentSessions', 'goals', 'lastProgress', 'bodyAssessments'] as const;
export const RECENT_DAYS = 30;
const DAY_MS = 24 * 60 * 60_000;

const planSummary = ({ name, model, days, cycle }: Plan) => ({ name, model, workouts: ((model === 'weekly' ? days : cycle) ?? []).filter((d) => d.workoutId !== null).length });

export const createMemberDataQuery = (read: ReadModelRepository, clock: Clock) => {
  const summary = async (familyId: string, memberId: string, now: Date, timeZone: string): Promise<Record<(typeof KEYS)[number], unknown>> => {
    const [plans, workouts, headers, goals, entries, assessments] = await Promise.all([
      read.list(familyId, 'PLAN', memberId),
      read.list(familyId, 'WORKOUT', memberId),
      read.listSessionHeaders(familyId),
      read.list(familyId, 'GOAL', memberId),
      read.list(familyId, 'ENTRY', memberId),
      read.list(familyId, 'ASSESSMENT', memberId),
    ]);
    const plan = plans.find((p) => p.active);
    const since = new Date(now.getTime() - RECENT_DAYS * DAY_MS).toISOString();
    const performed = headers.filter((s) => s.memberId === memberId && s.status === 'completed').map((s) => s.performedAt).sort(compareInstants);
    const lastSession = performed.at(-1);
    const last = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)).at(-1);
    return {
      workoutPlan: plan ? planSummary(plan) : null,
      workouts: { count: workouts.length },
      recentSessions: { days: RECENT_DAYS, count: performed.filter((at) => compareInstants(at, since) >= 0).length, lastDate: lastSession ? localDateOf(lastSession, timeZone) : null },
      goals: goals
        .filter((g) => g.status === 'active')
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((g) => ({ title: g.title, measureId: g.measureId, performanceName: g.performanceName, targetValue: g.targetValue, unit: g.unit, percentComplete: goalProgress(g, entries).percentComplete })),
      lastProgress: last ? { measureId: last.measureId, performanceName: last.performanceName, value: last.value, unit: last.unit, date: last.date } : null,
      bodyAssessments: { count: assessments.length, lastDate: [...assessments].sort(byAssessmentRecency)[0]?.date ?? null },
    };
  };

  return async ({ familyId, memberId, viewer, timeZone }: MemberDataQuery) => {
    const stored = await read.getDirectory(familyId);
    if (!stored) throw new NotFoundError('Família não encontrada.', 'family-not-found');
    familyMember(stored.directory, memberId);
    const now = clock.now();
    const open = isOpen(await read.getReveal(familyId, memberId, viewer.operatorId), viewer, now);
    const values = open ? await summary(familyId, memberId, now, timeZone) : undefined;
    const hidden = { hidden: true, ...(viewer.mayReveal ? { reveal: { command: 'CMD-AdminRevealSensitiveData', memberId } } : {}) };
    return { module: 'health' as const, items: KEYS.map((key) => ({ key, sensitive: true, value: values ? values[key] : hidden })) };
  };
};

export type MemberData = ReturnType<typeof createMemberDataQuery>;
