// Screen state of the task board over TanStack Query: the viewer's family, the board of a day and what one tap changes in it.

import { useOnlineStatus, useSnackbar } from '@mfp/ui';
import { isHttpError } from '@mfp/web-networking';
import { keepPreviousData, useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import { addDays, findOccurrence, isComplete, localDate, marked, markDate, unmarked, WEEK_DAYS, withOccurrence, type BoardContext, type BoardDay, type Occurrence } from '../../../domain/board.ts';
import type { BoardFilter } from '../../../domain/filter.ts';
import { SEARCH_MIN } from '../../../domain/search.ts';
import { t } from './texts.ts';
import { useTimer } from './use-timer.tsx';

export const keys = {
  context: ['tasks', 'context'] as const,
  family: (familyId: string) => ['tasks', familyId] as const,
  day: (familyId: string, date: string, today: string) => ['tasks', familyId, 'day', date, today] as const,
  week: (familyId: string, from: string, today: string) => ['tasks', familyId, 'week', from, today] as const,
  search: (familyId: string, text: string, today: string) => ['tasks', familyId, 'search', text, today] as const,
  stars: (familyId: string, memberId: string) => ['tasks', familyId, 'stars', memberId] as const,
  rewards: (familyId: string) => ['tasks', familyId, 'rewards'] as const,
  templates: (familyId: string) => ['tasks', familyId, 'templates'] as const,
  habit: (familyId: string, seriesId: string, memberId: string, month: string, today: string) => ['tasks', familyId, 'habit', seriesId, memberId, month, today] as const,
  task: (familyId: string, occurrenceKey: string, today: string) => ['tasks', familyId, 'task', occurrenceKey, today] as const,
};
const CHANGE = ['tasks', 'change'] as const;

/** Changes of other devices show in up to 60 s (RNF-DESEMP-011): the wait plus the read fit in it. */
export const REFRESH_EVERY_MS = 45_000;

/**
 * Today by the device's clock. The board left open moves to the new day on its own (RN-TAR-QUADRO-004); the clock is
 * looked at once a minute at most, because a device that slept does not run a longer timer on time.
 */
export function useToday(): string {
  const { now } = useTasksDependencies();
  const [today, setToday] = useState(() => localDate(now()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const look = () => {
      clearTimeout(timer);
      const at = now();
      setToday(localDate(at));
      const midnight = new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1).getTime() - at.getTime();
      timer = setTimeout(look, Math.min(midnight + 50, 60_000));
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [now]);
  return today;
}

export function useBoardContext() {
  const { gateway } = useTasksDependencies();
  const context = useQuery({
    queryKey: keys.context,
    queryFn: ({ signal }) => gateway.getContext({ signal }),
    staleTime: (query) => (query.state.data ? 60_000 : 0),
    // The context holds the members, so the family module reads it again after a change in the family.
    meta: { household: true },
  });
  // "No family yet" is asked again on every mount: the family can be created while this remote is loaded.
  return !context.data && context.isFetching ? ({ ...context, isPending: true } as typeof context) : context;
}

/** The board of a day, or of the seven days from `from`. */
export function useBoard(context: BoardContext | null | undefined, from: string, days: 1 | typeof WEEK_DAYS, today: string) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  const marking = useIsMutating({ mutationKey: CHANGE }) > 0;
  return useQuery({
    queryKey: days === 1 ? keys.day(familyId, from, today) : keys.week(familyId, from, today),
    queryFn: async ({ signal }) => {
      const board = await gateway.getBoard({ familyId, from, days, today }, { signal });
      if (board.length !== days) throw new Error(`GetTaskBoard answered ${board.length} days, not ${days}`);
      return board;
    },
    enabled: familyId !== '',
    staleTime: 0,
    // A read that started before a mark was saved would take it back for a moment.
    refetchInterval: marking ? false : REFRESH_EVERY_MS,
  });
}

/** What this device hides on the board. */
export function useBoardFilter() {
  const { device } = useTasksDependencies();
  const [filter, setFilter] = useState<BoardFilter>(() => device.filter());
  const change = (next: BoardFilter) => {
    setFilter(next);
    device.setFilter(next);
  };
  return [filter, change] as const;
}

const TYPING_MS = 250;

/** Tasks by name or description, asked when the typing pauses; the earlier answer stays until the next one arrives. */
export function useTaskSearch(context: BoardContext | null | undefined, text: string, today: string) {
  const { gateway } = useTasksDependencies();
  const [asked, setAsked] = useState(() => text.trim());
  useEffect(() => {
    const timer = setTimeout(() => setAsked(text.trim()), TYPING_MS);
    return () => clearTimeout(timer);
  }, [text]);
  const familyId = context?.familyId ?? '';
  const enabled = familyId !== '' && asked.length >= SEARCH_MIN;
  const found = useQuery({
    queryKey: keys.search(familyId, asked, today),
    queryFn: ({ signal }) => gateway.search({ familyId, text: asked, today }, { signal }),
    enabled,
    placeholderData: keepPreviousData,
  });
  return { found, asked } as const;
}

/** What one tap changes in an occurrence. `credit`: who did an open chore; `take` and `giveBack`: whose it is this time. */
export type Change =
  | { readonly kind: 'mark' | 'unmark' | 'skip' | 'unskip' | 'take' | 'giveBack'; readonly occurrence: Occurrence }
  | { readonly kind: 'credit'; readonly occurrence: Occurrence; readonly completedBy: string };

/**
 * Changes an occurrence from the board (RF-TAR-QUADRO-005 and -006, RF-TAR-CHORE-005): it changes on screen at once and
 * goes back if the service refuses; whose an open chore is, only the service knows, so taking it waits for the answer.
 * `celebrating` is the member who has just completed today, once a day on this device (RF-TAR-QUADRO-010).
 */
export function useBoardActions(context: BoardContext, date: string, today: string, onWhoDid: (occurrence: Occurrence) => void) {
  const { gateway, now, device } = useTasksDependencies();
  const client = useQueryClient();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const { timer, stop } = useTimer();
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const { familyId, memberId, isAdult, members } = context;
  const key = useMemo(() => keys.day(familyId, date, today), [familyId, date, today]);
  useEffect(() => setCelebrating(null), [date, today]);
  const nameOf = (id: string | null) => members.find((m) => m.memberId === id)?.displayName ?? '';
  const current = (o: Occurrence): Occurrence => {
    const day = client.getQueryData<ReadonlyArray<BoardDay>>(key)?.[0];
    return (day && findOccurrence(day, o.occurrenceKey)) ?? o;
  };

  const replace = (next: Occurrence) => client.setQueryData<ReadonlyArray<BoardDay>>(key, (days) => days?.map((day) => withOccurrence(day, next)));

  const onScreen = (change: Change): Occurrence | null => {
    const { occurrence: o } = change;
    switch (change.kind) {
      case 'mark':
        return marked(o, memberId, date, now());
      case 'credit':
        return marked(o, memberId, date, now(), change.completedBy);
      case 'unmark':
      case 'unskip':
        return unmarked(o, date, today);
      case 'skip':
        return { ...o, state: 'skipped' };
      default:
        return null;
    }
  };

  const save = (change: Change): Promise<Occurrence | void> => {
    const input = { familyId, occurrenceKey: change.occurrence.occurrenceKey, today };
    switch (change.kind) {
      case 'mark':
        return gateway.complete({ ...input, date: markDate(date, today) });
      case 'credit':
        return gateway.complete({ ...input, date: markDate(date, today), completedBy: change.completedBy });
      case 'unmark':
        return gateway.reopen(input);
      case 'skip':
        return gateway.skip(input);
      case 'unskip':
        return gateway.unskip(input);
      default:
        return gateway.claim({ ...input, release: change.kind === 'giveBack' });
    }
  };

  // A change waits for the one before it on the same task: the service could get "unmark" ahead of "mark" and leave it done.
  const saving = useRef(new Map<string, Promise<unknown>>());
  const saveInOrder = (change: Change): Promise<Occurrence | void> => {
    const { occurrenceKey } = change.occurrence;
    const before = saving.current.get(occurrenceKey);
    const saved = before ? before.then(() => save(change), () => save(change)) : save(change);
    saving.current.set(occurrenceKey, saved);
    return saved;
  };

  const { mutate } = useMutation({
    mutationKey: CHANGE,
    mutationFn: saveInOrder,
    onMutate: async (change) => {
      await client.cancelQueries({ queryKey: key });
      const next = onScreen(change);
      if (next) replace(next);
      if (change.kind === 'unmark') setCelebrating(null);
    },
    onSuccess: (answer, change) => {
      const { occurrence, kind } = change;
      // Done, or not this time: nothing is left to count (RF-TAR-HABITO-004 C04).
      if ((kind === 'mark' || kind === 'skip') && timer?.occurrenceKey === occurrence.occurrenceKey) stop();
      if (kind === 'skip') snackbar({ text: t.tasks.skippedToast(occurrence.title), action: { label: t.tasks.undoSkip, onAction: () => run({ kind: 'unskip', occurrence }) } });
      if (kind === 'take' && answer) {
        // Whoever took it first keeps it (RF-TAR-CHORE-005 C04).
        if (answer.memberId === memberId) snackbar({ text: t.tasks.takenToast(occurrence.title), action: { label: t.tasks.giveBack, onAction: () => run({ kind: 'giveBack', occurrence: answer }) } });
        else snackbar({ text: t.tasks.alreadyTaken(nameOf(answer.memberId)) });
      }
      const inOpen = occurrence.open && occurrence.memberId === null;
      if (inOpen && (kind === 'mark' || kind === 'credit')) {
        const who = nameOf(kind === 'credit' ? change.completedBy : memberId);
        snackbar({ text: t.tasks.doneBySentence(who), ...(isAdult && members.length > 1 ? { action: { label: t.workouts.swap, onAction: () => onWhoDid(current(occurrence)) } } : {}) });
      }
      // Skipping the last one left also completes the day, but only a mark is celebrated (RN-TAR-QUADRO-018).
      const group = client.getQueryData<ReadonlyArray<BoardDay>>(key)?.[0]?.members.find((m) => m.occurrences.some((o) => o.occurrenceKey === occurrence.occurrenceKey));
      if (kind !== 'mark' || date !== today || !group || !isComplete(group) || device.celebrated(group.memberId) === today) return;
      device.celebrate(group.memberId, today);
      setCelebrating(group.memberId);
    },
    onError: (error, { occurrence }) => {
      // Only this task goes back: others may have changed meanwhile.
      replace(occurrence);
      const gone = isHttpError(error) && error.kind === 'http' && error.status === 404;
      snackbar({ text: gone ? t.tasks.gone : t.common.network });
    },
    onSettled: () => {
      // The last change in progress reads the board again: an earlier read would undo the ones still being saved.
      if (client.isMutating({ mutationKey: CHANGE }) === 1) return client.invalidateQueries({ queryKey: keys.family(familyId) });
      return undefined;
    },
  });

  const run = (change: Change) => {
    if (!online) {
      snackbar({ text: t.timer.offline });
      return;
    }
    mutate({ ...change, occurrence: current(change.occurrence) });
  };
  const toggle = (occurrence: Occurrence) => run({ kind: current(occurrence).state === 'done' ? 'unmark' : 'mark', occurrence });
  return { run, toggle, celebrating } as const;
}

/** The task behind an occurrence and the next day it comes back in the next week, when it repeats. */
export function useTaskDetail({ familyId }: BoardContext, o: Occurrence, today: string) {
  const { gateway } = useTasksDependencies();
  const { seriesId, occurrenceKey } = o;
  const task = useQuery({ queryKey: keys.task(familyId, occurrenceKey, today), queryFn: ({ signal }) => gateway.getTask({ familyId, seriesId, occurrenceKey, today }, { signal }) });
  // Only the service calculates occurrences (ADR-0087): the next one is read from its board, and not guessed here.
  const from = addDays(today, 1);
  const week = useQuery({ queryKey: keys.week(familyId, from, today), queryFn: ({ signal }) => gateway.getBoard({ familyId, from, days: WEEK_DAYS, today }, { signal }), enabled: o.recurring });
  const next = week.data?.find((day) => (o.open ? day.open : day.members.flatMap((m) => m.occurrences)).some((x) => x.seriesId === seriesId && x.date === day.date && (o.open || x.memberId === o.memberId)));
  return { task: task.data, next: next?.date ?? null } as const;
}
