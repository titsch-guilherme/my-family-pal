// State of the Home screen: one TanStack query per source, so each widget loads and fails on its own (RN-INI-RESUMO-007,
// RN-INI-PAINEL-011), the member's preferences (ADR-0070) and the device clock (RN-INI-RESUMO-001, -003).

import { isHttpError, retryLateMember, retryThrottled } from '@mfp/web-networking';
import { getMemberPreferences, subscribeMemberPreferences } from '@mfp/web-navigation';
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { addDays, weekStartOf } from '../../../domain/calendar.ts';
import { msUntilNextGreeting } from '../../../domain/greeting.ts';
import { currentWindow } from '../../../domain/meals.ts';
import { noticeStack } from '../../../domain/notices.ts';
import { earlierRun, panelMembers, streakOf } from '../../../domain/panel.ts';
import { setupGuide } from '../../../domain/setup-guide.ts';
import { periodBefore, summaryPeriod } from '../../../domain/summaries.ts';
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

/** What the Home may show here: a module hidden in the environment (DEC-330) is neither read nor shown. */
export interface HomeLaunched {
  readonly assistant: boolean;
  readonly diary: boolean;
  readonly menu: boolean;
  readonly recipes: boolean;
  readonly workouts: boolean;
  readonly goals: boolean;
}

// A widget that fails shows its error in its own place at once, with "Tentar de novo" (RF-INI-RESUMO-007 C01): no silent
// retries that would keep the placeholder for seconds.
// Two refusals are asked again: the service that has not heard of the member yet, right after the family is created
// (DIV-377), and the gateway's "too many requests" (DIV-1182). Neither is about what the widget reads.
const askAgain = (failures: number, error: Error): boolean =>
  isHttpError(error) && error.problem?.code === 'not-a-family-member' ? retryLateMember(failures, error) : retryThrottled(failures, error);
// Read again every time the person comes back to the Home, with what is known on screen meanwhile: the 30 s the app keeps
// a read as fresh left what was just done out of the panel (DIV-210).
const ON_OPEN = { retry: askAgain, staleTime: 0, refetchOnMount: 'always' } as const;

/**
 * Waits between reads of a context that has no family. The Home opens right after the family is created, when the context
 * may still say "no family" for a moment (the projection catching up with CMD-CreateFamily): without reading it again,
 * the Home would stay empty until a reload (DIV-377, DIV-1373, as DIV-186). Each opening of the Home starts from the
 * first wait, and a read that fails counts too, so a service that is down is not called every 400 ms. When the waits run
 * out and the service still answers "no family", there is none; while it does not answer, the Home goes on asking.
 */
const NO_FAMILY_WAITS_MS: readonly number[] = [400, 800, 1_600, 3_200];
const NO_FAMILY_LAST_WAIT_MS = 30_000;

/**
 * The panel is for adults: the two summaries answer 403 to a dependent with an account (RN-INI-PAINEL-010), whose own
 * Home is the one of module 01 (RF-IDF-MEMBRO-005, DEC-313) and reads only the menu and what is their own.
 */
const forDependent = (launched: HomeLaunched): HomeLaunched => ({ ...launched, assistant: false, diary: false, workouts: false, goals: false });

/** `tourPending`: the module tour has something to show in this browser, and waits to know about a workout in progress. */
export function useHomeData(now: Date, launchedHere: HomeLaunched, tourPending: boolean) {
  const gateway = useHomeGateway();
  const prefs = usePreferences();

  const contextKey = [KEY, 'context'];
  const client = useQueryClient();
  const readsOf = (state?: { readonly dataUpdateCount: number; readonly errorUpdateCount: number }) => (state ? state.dataUpdateCount + state.errorUpdateCount : 0);
  const [readsBefore] = useState(() => readsOf(client.getQueryState(contextKey)));
  const context = useQuery({
    queryKey: contextKey, ...ON_OPEN,
    queryFn: ({ signal }) => gateway.myContext({ signal }),
    refetchInterval: ({ state }) => (state.data && !state.data.family ? (NO_FAMILY_WAITS_MS[readsOf(state) - readsBefore - 1] ?? NO_FAMILY_LAST_WAIT_MS) : false),
  });
  const readsHere = readsOf(client.getQueryState(contextKey)) - readsBefore;
  const noFamilyYet = context.data !== undefined && !context.data.family;
  const outOfFamily = noFamilyYet && !context.isFetching && !context.isError && readsHere > NO_FAMILY_WAITS_MS.length;
  const family = context.data?.family ?? null;
  const familyId = family?.familyId;
  const memberId = family?.memberId;
  const isAdmin = family?.role === 'admin';
  const dependent = family?.kind === 'dependent';
  const launched = useMemo(() => (dependent ? forDependent(launchedHere) : launchedHere), [dependent, launchedHere]);

  // The menu weeks that cover the current window and the next day (a Sunday night reaches Monday's week).
  const windowDate = new Date(`${currentWindow(now).date}T12:00:00`);
  const thisWeek = weekStartOf(now);
  const weeks = [...new Set([weekStartOf(windowDate), weekStartOf(addDays(now, 1)), thisWeek])];
  const period = summaryPeriod(now);

  const members = useQuery({ queryKey: [KEY, 'members', familyId], ...ON_OPEN, enabled: !!familyId, queryFn: ({ signal }) => gateway.members(familyId!, { signal }) });
  const menus = useQuery({
    queryKey: [KEY, 'menus', familyId, weeks.join()], ...ON_OPEN,
    enabled: !!familyId && launched.menu,
    queryFn: ({ signal }) => Promise.all(weeks.map((w) => gateway.weekMenu(familyId!, w, { signal }))),
  });
  const nutrition = useQuery({
    queryKey: [KEY, 'nutrition', familyId, period.date], ...ON_OPEN,
    enabled: !!familyId && launched.diary,
    queryFn: ({ signal }) => gateway.nutritionSummary(familyId!, period, { signal }),
  });
  const health = useQuery({
    queryKey: [KEY, 'health', familyId, period.date], ...ON_OPEN,
    enabled: !!familyId && (launched.workouts || launched.goals),
    queryFn: ({ signal }) => gateway.healthSummary(familyId!, period, { signal }),
  });
  const invites = useQuery({
    queryKey: [KEY, 'failed-invites', familyId], ...ON_OPEN,
    enabled: !!familyId && isAdmin,
    queryFn: ({ signal }) => gateway.failedInvites(familyId!, { signal }),
  });

  // Few people have the MCP: a read that fails shows no error, and the other notices come in without it.
  const mcpRequests = useQuery({
    queryKey: [KEY, 'mcp-requests', memberId], ...ON_OPEN,
    enabled: !!familyId && launched.assistant,
    queryFn: ({ signal }) => gateway.mcpRequests(context.data!.userId, { signal }),
  });

  const own = !!familyId && !!memberId && dependent;
  const ownTargets = useQuery({
    queryKey: [KEY, 'own-targets', familyId, memberId], ...ON_OPEN,
    enabled: own && launchedHere.diary,
    queryFn: ({ signal }) => gateway.ownTargets(familyId!, memberId!, { signal }),
  });
  const ownGoals = useQuery({
    queryKey: [KEY, 'own-goals', familyId, memberId], ...ON_OPEN,
    enabled: own && launchedHere.goals,
    queryFn: ({ signal }) => gateway.ownGoals(familyId!, memberId!, { signal }),
  });
  const ownPlan = useQuery({
    queryKey: [KEY, 'own-plan', familyId, memberId], ...ON_OPEN,
    enabled: own && launchedHere.workouts,
    queryFn: ({ signal }) => gateway.ownPlan(familyId!, memberId!, { signal }),
  });

  // The summary only tells of an open workout that is today's one of the plan (RN-INI-PAINEL-005): the tour waits for any,
  // also a dependent's (RN-ONB-MODULOS-002, DIV-2962). Only asked while the tour is pending: once in each browser, and when
  // there is news. Nothing is kept (`gcTime`): on the way back, the answer of the earlier visit would open the tour over a
  // workout started in between.
  const training = useQuery({
    queryKey: [KEY, 'training-now', familyId, memberId], ...ON_OPEN, gcTime: 0,
    enabled: !!familyId && !!memberId && launchedHere.workouts && tourPending,
    queryFn: ({ signal }) => gateway.trainingNow(familyId!, memberId!, { signal }),
  });

  const guideDismissed = prefs.preferences.firstStepsDismissed?.value === true;
  const conversations = useQuery({
    queryKey: [KEY, 'conversations', memberId], ...ON_OPEN,
    enabled: !!familyId && launched.assistant && !guideDismissed,
    queryFn: async ({ signal }) => (await gateway.ownConversations({ signal })) ?? null,
  });

  // Without Health here, the day counts only the diary (RN-INI-PAINEL-008).
  const dayHealth = launched.workouts ? health.data : undefined;
  const dayKnown = !!memberId && !!nutrition.data && (!launched.workouts || !!health.data);
  const near = useMemo(() => (dayKnown ? streakOf(memberId!, nutrition.data!, dayHealth) : undefined), [dayKnown, memberId, nutrition.data, dayHealth]);
  // A streak that fills the period goes on in the ones before it: read back until the day that broke it.
  const earlier = useQuery({
    queryKey: [KEY, 'earlier-streak', familyId, memberId, period.from, launched.workouts], ...ON_OPEN,
    enabled: near?.openEnded === true,
    queryFn: async ({ signal }) => {
      let days = 0;
      for (let before = periodBefore(period); ; before = periodBefore(before)) {
        const [food, training] = await Promise.all([gateway.nutritionSummary(familyId!, before, { signal }), launched.workouts ? gateway.healthSummary(familyId!, before, { signal }) : undefined]);
        const run = earlierRun(memberId!, food, training);
        days += run.days;
        if (!run.openEnded) return days;
      }
    },
  });
  const streak = useMemo(() => (!near ? undefined : !near.openEnded ? near : earlier.data === undefined ? undefined : { ...near, days: near.days + earlier.data }), [near, earlier.data]);

  const dismissed = useMemo(() => new Set(prefs.preferences.dismissedNotices.map((n) => n.key)), [prefs]);
  const menuOfWeek = menus.data?.find((m) => m?.weekStart === thisWeek) ?? null;
  // While the guide asks for the family's first menu, the notice would ask for the same thing right under it: it waits for
  // the first menu or for the guide to be dismissed (approved prototype, DIV-374).
  const guideMayAskMenu = launched.menu && launched.recipes && launched.diary && !guideDismissed && menus.data !== undefined && !menuOfWeek;
  const guideAsksMenu = guideMayAskMenu && nutrition.data?.setup.everHadMenu === false;
  const waiting = (launched.assistant && mcpRequests.isPending && mcpRequests.fetchStatus !== 'paused') || (launched.menu && menus.data === undefined) || (isAdmin && invites.data === undefined) || (guideMayAskMenu && nutrition.data === undefined && !nutrition.isLoadingError);
  const notices = useMemo(
    () =>
      waiting
        ? undefined
        : noticeStack({ mcpRequests: mcpRequests.data ?? [], ...(isAdmin && invites.data ? { failedInvites: invites.data } : {}), ...(launched.menu && !guideAsksMenu ? { menu: menuOfWeek } : {}), weekStart: thisWeek }, dismissed),
    [waiting, guideAsksMenu, launched.menu, mcpRequests.data, invites.data, isAdmin, menuOfWeek, thisWeek, dismissed],
  );

  const shown = useMemo(() => (members.data && memberId ? panelMembers(members.data, memberId) : undefined), [members.data, memberId]);
  /** Place of each active member in the Family screen: the avatar's tone, the same in the diary and the workouts. */
  const places = useMemo(() => new Map((members.data ?? []).filter((m) => m.status === 'active').map((m, i) => [m.memberId, i])), [members.data]);

  // The guide waits for every source, so its tabs do not come in one by one; one that failed only takes its own tab out.
  const settled = [members, nutrition, health, conversations].every((q) => q.fetchStatus === 'idle' || q.data !== undefined);
  const guide =
    !memberId || guideDismissed || !settled
      ? null
      : setupGuide(
          {
            isAdmin,
            otherMembers: members.data?.filter((m) => m.memberId !== memberId && m.status !== 'removed').length,
            ownConversations: conversations.data ?? undefined,
            assistantLaunched: launched.assistant,
            nutrition: launched.menu && launched.recipes ? nutrition.data?.setup : undefined,
            health: launched.workouts && launched.goals ? health.data?.setup : undefined,
          },
          false,
        );

  const trainingNow =
    !familyId
      ? null
      : (training.data ?? (!launchedHere.workouts || training.isLoadingError || training.fetchStatus === 'paused' ? false : null));

  const queries = { context, members, menus, nutrition, health, invites, mcpRequests, conversations, earlier, ownTargets, ownGoals, ownPlan } as const;
  return {
    queries,
    dependent,
    launched,
    all: Object.values(queries) as readonly UseQueryResult<unknown>[], /** Read again for a while before it is taken as true: the service may not know the new family yet. */ noFamilyYet, outOfFamily,
    familyId,
    me: memberId,
    members: shown,
    places,
    notices,
    guide,
    dayHealth,
    /** The person's own workout in progress, of any workout; `null` without a family, while the tour is not pending or the answer is on its way. */
    trainingNow,
    streak,
    bestStreak: prefs.preferences.homeBestStreak?.value,
  } as const;
}

export type HomeData = ReturnType<typeof useHomeData>;
