// Screen state of the calendar over TanStack Query: the clock, the viewer's family, the lines of a period with its layers
// and the commands over an event.

import { useMainNavigation } from '@mfp/web-navigation/react';
import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import type { CalendarItem, FamilyContext } from '../../../domain/calendar.ts';
import type { CalendarGateway } from '../../../domain/calendar-gateway.ts';
import { addDays, localDate } from '../../../domain/dates.ts';
import { LAYERS, type CalendarFilter, type Layer } from '../../../domain/filter.ts';
import { mealItems, menuWeeks, workoutItems } from '../../../domain/layers.ts';
import { SEARCH_MIN } from '../../../domain/search.ts';
import { listText } from './format.ts';

export const keys = {
  context: ['calendar', 'context'] as const,
  family: (familyId: string) => ['calendar', familyId] as const,
  events: (familyId: string, from: string, to: string, today: string) => ['calendar', familyId, 'events', from, to, today] as const,
  chores: (familyId: string, from: string, to: string, today: string) => ['calendar', familyId, 'chores', from, to, today] as const,
  meals: (familyId: string, weekStart: string) => ['calendar', familyId, 'meals', weekStart] as const,
  plan: (familyId: string, memberId: string) => ['calendar', familyId, 'plan', memberId] as const,
  event: (familyId: string, eventId: string, day: string | null) => ['calendar', familyId, 'event', eventId, day] as const,
  /** Until when a reading that was just asked for is waited for. */
  reading: (familyId: string) => ['calendar', familyId, 'reading'] as const,
  agendas: (familyId: string) => ['calendar', familyId, 'agendas'] as const,
  reminders: (familyId: string) => ['calendar', familyId, 'reminders'] as const,
  search: (familyId: string, text: string, today: string) => ['calendar', familyId, 'search', text, today] as const,
};

/** Changes of other devices show in up to 60 s (RNF-DESEMP-011): the wait plus the read fit in it. */
export const REFRESH_EVERY_MS = 45_000;

/**
 * The device's clock, once a minute: what ended fades and the calendar left open moves to the new day by itself. A
 * device that slept does not run a longer timer on time, so it is also looked at when the page shows again.
 */
export function useClock(): { readonly now: Date; readonly today: string } {
  const { now: read } = useCalendarDependencies();
  const [now, setNow] = useState(read);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const look = () => {
      clearTimeout(timer);
      const at = read();
      setNow(at);
      timer = setTimeout(look, 60_050 - (at.getTime() % 60_000));
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [read]);
  return { now, today: localDate(now) };
}

export function useFamilyContext() {
  const { gateway } = useCalendarDependencies();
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

/** Events of the period, up to 42 days. */
export function useEvents(context: FamilyContext | null | undefined, from: string, to: string, today: string, enabled = true) {
  const { gateway } = useCalendarDependencies();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: keys.events(familyId, from, to, today),
    queryFn: ({ signal }) => gateway.listEvents({ familyId, from, to, today }, { signal }),
    enabled: enabled && familyId !== '',
    staleTime: 0,
    refetchInterval: REFRESH_EVERY_MS,
  });
}

/** Whether the family has no event near today, neither behind nor ahead; `null` until it is known. */
export function useNothingYet(context: FamilyContext | null | undefined, today: string, ask: boolean): boolean | null {
  const before = useEvents(context, addDays(today, -41), today, today, ask);
  const after = useEvents(context, today, addDays(today, 41), today, ask);
  if (!ask) return false;
  if (before.data && after.data) return before.data.length + after.data.length === 0;
  return before.isError || after.isError ? false : null;
}

/** Layers whose module is launched in this environment (`hiddenModules`); chores are of this service. */
export function useLayersOffered(): ReadonlyArray<Layer> {
  const sections = useMainNavigation()?.sections;
  const launched = (section: string) => sections === undefined || sections.includes(section);
  return LAYERS.filter((layer) => layer === 'chores' || launched(layer === 'meals' ? 'nutrition/menu' : 'health/workouts'));
}

export interface LayerState {
  readonly layer: Layer;
  readonly items: ReadonlyArray<CalendarItem>;
  readonly failed: boolean;
  readonly refetch: () => Promise<unknown>;
}

/** The layers turned on. Each one is asked on its own: one that fails does not hide the events (RN-TAR-CALENDARIO-011). */
export function useLayers(context: FamilyContext | null | undefined, days: ReadonlyArray<string>, today: string, on: ReadonlyArray<Layer>): ReadonlyArray<LayerState> {
  const { gateway } = useCalendarDependencies();
  const familyId = context?.familyId ?? '';
  const [from = today, to = today] = [days[0], days.at(-1)];
  const has = (layer: Layer) => familyId !== '' && on.includes(layer);
  // A dependent has only their own workouts to see (RF-TAR-CALENDARIO-006 C03).
  const trainees = context ? (context.isAdult ? context.members.map((m) => m.memberId) : [context.memberId]) : [];

  const chores = useQuery({
    queryKey: keys.chores(familyId, from, to, today),
    queryFn: ({ signal }) => gateway.listChores({ familyId, from, to, today }, { signal }),
    enabled: has('chores'),
    refetchInterval: REFRESH_EVERY_MS,
  });
  const meals = useQueries({
    queries: (has('meals') ? menuWeeks(from, to) : []).map((weekStart) => ({ queryKey: keys.meals(familyId, weekStart), queryFn: ({ signal }: { signal: AbortSignal }) => gateway.listMeals({ familyId, weekStart }, { signal }) })),
  });
  const plans = useQueries({
    queries: (has('workouts') ? trainees : []).map((memberId) => ({ queryKey: keys.plan(familyId, memberId), queryFn: ({ signal }: { signal: AbortSignal }) => gateway.getWorkoutPlan({ familyId, memberId }, { signal }) })),
  });

  if (!context) return [];
  const failed = (queries: ReadonlyArray<{ readonly isLoadingError: boolean }>) => queries.some((q) => q.isLoadingError);
  const again = (queries: ReadonlyArray<{ readonly refetch: () => Promise<unknown> }>) => () => Promise.all(queries.map((q) => q.refetch()));
  const all: ReadonlyArray<LayerState> = [
    { layer: 'chores', items: chores.data ?? [], failed: failed([chores]), refetch: again([chores]) },
    { layer: 'meals', items: mealItems(meals.flatMap((q) => q.data ?? []), context, listText), failed: failed(meals), refetch: again(meals) },
    { layer: 'workouts', items: plans.flatMap((q, i) => workoutItems(trainees[i] ?? '', q.data ?? null, days, today)), failed: failed(plans), refetch: again(plans) },
  ];
  return all.filter(({ layer }) => has(layer));
}

/** What this device shows. */
export function useCalendarFilter() {
  const { device } = useCalendarDependencies();
  const [filter, setFilter] = useState<CalendarFilter>(() => device.filter());
  const change = (next: CalendarFilter) => {
    setFilter(next);
    device.setFilter(next);
  };
  return [filter, change] as const;
}

export function useEvent(context: FamilyContext, eventId: string, day: string | null) {
  const { gateway } = useCalendarDependencies();
  const { familyId } = context;
  return useQuery({
    queryKey: keys.event(familyId, eventId, day),
    queryFn: ({ signal }) => gateway.getEvent({ familyId, eventId, ...(day ? { occurrenceDate: day } : {}) }, { signal }),
    staleTime: 0,
    retry: false,
  });
}

/** The event as it is now, read once: a form does not change under who is filling it in. */
export function useEventToEdit(context: FamilyContext | null | undefined, eventId: string | undefined, day: string | null) {
  const { gateway } = useCalendarDependencies();
  const familyId = context?.familyId ?? '';
  const read = (signal?: AbortSignal) => gateway.getEvent({ familyId, eventId: eventId ?? '', ...(day ? { occurrenceDate: day } : {}) }, signal ? { signal } : {});
  const event = useQuery({
    queryKey: [...keys.family(familyId), 'edit', eventId, day],
    queryFn: ({ signal }) => read(signal),
    enabled: familyId !== '' && eventId !== undefined,
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  return { event, read: () => read() } as const;
}

const TYPING_MS = 250;

/** Asked when the typing pauses; the earlier answer stays until the next one arrives. */
export function useEventSearch(context: FamilyContext | null | undefined, text: string, today: string) {
  const { gateway } = useCalendarDependencies();
  const [asked, setAsked] = useState(() => text.trim());
  useEffect(() => {
    const timer = setTimeout(() => setAsked(text.trim()), TYPING_MS);
    return () => clearTimeout(timer);
  }, [text]);
  const familyId = context?.familyId ?? '';
  const found = useQuery({
    queryKey: keys.search(familyId, asked, today),
    queryFn: ({ signal }) => gateway.search({ familyId, text: asked, today }, { signal }),
    enabled: familyId !== '' && asked.length >= SEARCH_MIN,
    placeholderData: keepPreviousData,
  });
  return { found, asked } as const;
}

interface CommandOptions {
  /** Reads again also when it failed: a part of it may have been saved. */
  readonly evenIfFailed?: boolean;
  readonly onSaved?: () => void;
}

/** Runs a command over the calendar and reads it again, without waiting: a slow read must not hold the screen. */
export function useEventCommand({ familyId }: FamilyContext, { evenIfFailed = false, onSaved }: CommandOptions = {}) {
  const { gateway } = useCalendarDependencies();
  const client = useQueryClient();
  // A second click comes before `isPending` reaches the screen, and the service would do it all again.
  const running = useRef(false);
  const command = useMutation({
    mutationFn: (run: (gateway: CalendarGateway, familyId: string) => Promise<void>) => run(gateway, familyId),
    onSuccess: () => onSaved?.(),
    onSettled: (_data, error) => {
      running.current = false;
      if (!error || evenIfFailed) void client.invalidateQueries({ queryKey: keys.family(familyId), predicate: ({ queryKey }) => queryKey[2] !== 'edit' });
    },
  });
  const mutate: typeof command.mutate = (...call) => {
    if (running.current) return;
    running.current = true;
    command.mutate(...call);
  };
  return { ...command, mutate } as const;
}
