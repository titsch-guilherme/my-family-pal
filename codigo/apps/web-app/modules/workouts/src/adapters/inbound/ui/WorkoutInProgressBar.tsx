// Card "Continuar" of the workout in progress, above the main navigation (RF-SAU-EXECUCAO-015). The host draws it on the
// root screens of the destinations (`FeatureModule.aboveNavigation`); Treinos already shows the workout in a banner.

import { SessionBar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useQueries } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router';
import { useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { currentExercise } from '../../../domain/session.ts';
import { elapsedMs, restLeftMs } from '../../../domain/session-pause.ts';
import type { Household, Member } from '../../../domain/workouts.ts';
import { keys, useHousehold } from './library-common.tsx';
import { formatElapsed, formatRest } from './session-format.ts';
import { leadsDependent, useTick } from './session-state.ts';
import { t } from './texts.ts';

/** Going from one main screen to another does not ask the service again within this time. */
const FRESH_MS = 15_000;
/** The spoken rest goes down in steps, so the name of the card does not change every second. */
const SPOKEN_REST_STEP = 15;

const minutesText = (n: number): string => (n === 1 ? t.workouts.sessionBarMinute : t.workouts.sessionBarMinutes(n));

/** Whose workouts may be the person's to continue: their own first, then the dependents'. */
const followed = (hh: Household): ReadonlyArray<Member> =>
  hh.members.filter((m) => m.memberId === hh.viewerMemberId || (hh.viewerKind !== 'dependent' && leadsDependent(hh, m))).sort((a, b) => Number(b.memberId === hh.viewerMemberId) - Number(a.memberId === hh.viewerMemberId));

export function WorkoutInProgressBar() {
  const { pathname } = useLocation();
  return pathname.startsWith(routes.workouts.root()) ? null : <Bar />;
}

function Bar() {
  const uc = useSessionUseCases();
  const household = useHousehold().data;
  const members = household ? followed(household) : [];
  const reads = useQueries({
    queries: members.map((m) => ({ queryKey: keys.session(m.memberId), queryFn: ({ signal }: { signal: AbortSignal }) => uc.getSessionProgress(m.memberId, { signal }), staleTime: FRESH_MS })),
  });
  // A dependent's workout is theirs only when they lead it: another guardian, or the dependent, may be the one in it (C06).
  const at = reads.findIndex((r, i) => r.data && (members[i]?.memberId === household?.viewerMemberId || r.data.recordedBy === household?.viewerMemberId));
  const session = reads[at]?.data;
  const member = members[at];
  useTick(!!session && !session.pausedAt);
  if (!household || !session || !member) return null;

  const now = uc.now();
  const elapsed = elapsedMs(session, now);
  // With only the rest paused, the workout's clock goes on (RN-SAU-EXECUCAO-014) and is what the card shows.
  const restLeft = session.rest && !session.rest.paused && !session.pausedAt ? Math.ceil(restLeftMs(session.rest, now) / 1000) : 0;
  const variant = session.pausedAt ? 'paused' : restLeft > 0 ? 'rest' : 'running';
  const workout = session.workoutName ?? t.workouts.freeWorkout;
  const total = session.exercises.length;
  const step = total ? t.session.step(currentExercise(session) + 1, total) : t.session.noExercisesYet;
  const theirs = leadsDependent(household, member);
  const spokenTime = variant === 'rest' ? t.workouts.sessionBarRestSpoken(Math.ceil(restLeft / SPOKEN_REST_STEP) * SPOKEN_REST_STEP) : minutesText(Math.floor(elapsed / 60_000));
  const spoken = [theirs ? `${member.displayName}, ${workout}` : workout, spokenTime, step.toLowerCase()] as const;
  return (
    <SessionBar
      variant={variant}
      title={theirs ? t.health.joinDot(member.displayName, workout) : workout}
      time={variant === 'rest' ? t.session.restChip(formatRest(restLeft)) : variant === 'paused' ? t.workouts.sessionBarPaused : formatElapsed(elapsed)}
      meta={variant === 'paused' ? t.health.joinDot(formatElapsed(elapsed), step) : step}
      action={t.common.continue}
      label={variant === 'paused' ? t.workouts.sessionBarPausedLabel(...spoken) : t.workouts.sessionBarLabel(...spoken)}
      renderLink={(props) => <Link to={`${routes.workouts.root()}/session${theirs ? `?member=${encodeURIComponent(member.memberId)}` : ''}`} {...props} />}
    />
  );
}
