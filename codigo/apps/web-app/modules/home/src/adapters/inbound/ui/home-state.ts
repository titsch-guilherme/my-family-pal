// State of the Home screen: one TanStack query per card, so each card loads and fails on its own (RN-INI-RESUMO-007),
// the member's preferences (ADR-0070) and the device clock (RN-INI-RESUMO-001, -003).

import { getMemberPreferences, subscribeMemberPreferences } from '@mfp/web-navigation';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { addDays, weekStartOf } from '../../../domain/calendar.ts';
import { firstSteps } from '../../../domain/first-steps.ts';
import { msUntilNextGreeting } from '../../../domain/greeting.ts';
import { currentWindow, nextMeal } from '../../../domain/meals.ts';
import { nextWorkout } from '../../../domain/next-workout.ts';
import { noticeStack } from '../../../domain/notices.ts';
import { useHomeClock, useHomeGateway } from '../../../di/home-dependencies.tsx';

/** Device clock, re-read at each minute boundary (meal windows change by the minute, the greeting at its limits). */
export function useNow(): Date {
  const clock = useHomeClock();
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const untilMinute = 60_000 - (now.getTime() % 60_000);
    const timer = setTimeout(() => setNow(clock()), Math.min(untilMinute, msUntilNextGreeting(now)));
    return () => clearTimeout(timer);
  }, [now, clock]);
  return now;
}

const usePreferences = () => useSyncExternalStore(subscribeMemberPreferences, getMemberPreferences, getMemberPreferences);

const KEY = 'home';

export function useHomeData(now: Date, assistantLaunched: boolean) {
  const gateway = useHomeGateway();
  const prefs = usePreferences();

  const context = useQuery({ queryKey: [KEY, 'context'], queryFn: ({ signal }) => gateway.myContext({ signal }) });
  const family = context.data?.family ?? null;
  const familyId = family?.familyId;
  const memberId = family?.memberId;
  const isAdmin = family?.role === 'admin';

  // The menu weeks that cover the current window and the next day (a Sunday night reaches Monday's week).
  const windowDate = new Date(`${currentWindow(now).date}T12:00:00`);
  const thisWeek = weekStartOf(now);
  const weeks = [...new Set([weekStartOf(windowDate), weekStartOf(addDays(windowDate, 1)), thisWeek])];

  const menus = useQuery({
    queryKey: [KEY, 'menus', familyId, weeks.join()],
    enabled: !!familyId,
    queryFn: ({ signal }) => Promise.all(weeks.map(async (w) => [w, await gateway.weekMenu(familyId!, w, { signal })] as const)),
  });
  const invites = useQuery({
    queryKey: [KEY, 'failed-invites', familyId],
    enabled: !!familyId && isAdmin,
    queryFn: ({ signal }) => gateway.failedInvites(familyId!, { signal }),
  });
  const plan = useQuery({
    queryKey: [KEY, 'workout-plan', familyId, memberId],
    enabled: !!familyId && !!memberId,
    queryFn: ({ signal }) => gateway.workoutPlan(familyId!, memberId!, { signal }),
  });
  const stepsDismissed = prefs.preferences.firstStepsDismissed?.value === true;
  const steps = useQuery({
    queryKey: [KEY, 'first-steps', familyId, memberId, isAdmin],
    enabled: !!familyId && !!memberId && !stepsDismissed,
    queryFn: async ({ signal }) => {
      const [otherMembers, recipes, ownWorkouts, ownConversations] = await Promise.all([
        isAdmin ? gateway.otherMembers(familyId!, memberId!, { signal }) : Promise.resolve(undefined),
        gateway.recipes(familyId!, { signal }),
        gateway.ownWorkouts(familyId!, memberId!, { signal }),
        gateway.ownConversations({ signal }),
      ]);
      return { otherMembers, recipes, ownWorkouts, ownConversations };
    },
  });

  const dismissed = useMemo(() => new Set(prefs.preferences.dismissedNotices.map((n) => n.key)), [prefs]);
  const menuOfWeek = menus.data?.find(([w]) => w === thisWeek)?.[1];
  const notices = useMemo(
    () =>
      menus.data === undefined || (isAdmin && invites.data === undefined)
        ? undefined
        : noticeStack({ ...(isAdmin && invites.data ? { failedInvites: invites.data } : {}), menu: menuOfWeek ?? null, weekStart: thisWeek }, dismissed),
    [menus.data, invites.data, isAdmin, menuOfWeek, thisWeek, dismissed],
  );
  const meal = menus.data ? nextMeal(menus.data.map(([, m]) => m), now) : undefined;
  const workout = plan.data ? nextWorkout(plan.data, now) : undefined;
  const stepList = stepsDismissed
    ? null
    : steps.data
      ? firstSteps({ isAdmin, assistantLaunched, ...withoutUndefined(steps.data) }, false)
      : undefined;

  return {
    context,
    queries: { menus, invites, plan, steps },
    familyId,
    isAdmin,
    notices,
    meal,
    workout,
    steps: stepList,
  } as const;
}

function withoutUndefined<T extends object>(o: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as { [K in keyof T]?: Exclude<T[K], undefined> };
}
