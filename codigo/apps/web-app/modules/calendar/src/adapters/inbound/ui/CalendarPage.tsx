// The family calendar (prototype Calendario; RF-TAR-CALENDARIO-001, -003, -004, -006 and -007).

import {
  ASSISTIVE_ONLY,
  ActionDock,
  Banner,
  Button,
  DataStatus,
  EmptyState,
  IconButton,
  PullToRefresh,
  Screen,
  SegmentedControl,
  Skeleton,
  SkeletonShape,
  TopBar,
  formatDataTime,
  iconButtonClass,
  isWaitingForNetwork,
  refetchSucceeded,
  useOnlineStatus,
  useScreenRefresh,
  useSnackbar,
  useWindowSizeClass,
} from '@mfp/ui';
import { useCallback, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import { agendasOn, withAgenda } from '../../../domain/agendas.ts';
import { daysIn, inReach, isView, moved, type CalendarItem, type View } from '../../../domain/calendar.ts';
import { isDate, localDate } from '../../../domain/dates.ts';
import type { EventDetail } from '../../../domain/event.ts';
import { filtered, type Layer } from '../../../domain/filter.ts';
import { AGENDAS_PATH } from './AgendaParts.tsx';
import { FilterChip, FilterSheet } from './CalendarFilter.tsx';
import { AgendaView, MonthView, WeekView, type ViewProps } from './CalendarViews.tsx';
import './calendar.css';
import { DeleteEvent } from './DeleteEvent.tsx';
import { titleOf } from './EventLine.tsx';
import { EventSheet } from './EventSheet.tsx';
import { clockTime, monthTitle, rangeText } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { MoreOptions, StaleAgenda } from './MoreOptions.tsx';
import { t } from './texts.ts';
import { useConnections, useRefreshAgendas } from './use-agendas.ts';
import { useCalendarFilter, useClock, useEvents, useFamilyContext, useLayers, useLayersOffered, useNothingYet } from './use-calendar.ts';

export const NEW_EVENT_PATH = '/calendar/new';

const VIEW = { agenda: AgendaView, week: WeekView, month: MonthView } as const;
const LAYER_FAILED: Readonly<Record<Layer, () => string>> = { chores: () => t.calendar.choresFailed, meals: () => t.calendar.mealsFailed, workouts: () => t.calendar.workoutsFailed };

const periodText = (view: View, days: ReadonlyArray<string>, date: string, today: string): string => {
  if (view === 'month') return monthTitle(date);
  if (view === 'agenda' && date === today) return t.calendar.fromToday;
  return rangeText(days[0] ?? date, days.at(-1) ?? date, today);
};

interface NavProps {
  readonly view: View;
  readonly date: string;
  readonly days: ReadonlyArray<string>;
  readonly today: string;
  readonly onView: (view: View) => void;
  readonly onDate: (date: string) => void;
}

function CalendarNav({ view, date, days, today, onView, onDate }: NavProps) {
  const arrow = (step: 1 | -1, label: string, icon: string) => {
    const to = moved(view, date, step, today);
    return (
      <IconButton label={label} disabled={!inReach(to, today)} onClick={() => onDate(to)}>
        <Glyph d={icon} />
      </IconButton>
    );
  };
  return (
    <div className="cal-bar">
      <SegmentedControl<View>
        mode="pressed"
        label={t.calendar.mode}
        value={view}
        items={[
          { id: 'agenda', label: t.calendar.agenda },
          { id: 'week', label: t.calendar.week },
          { id: 'month', label: t.calendar.month },
        ]}
        onChange={onView}
      />
      <div className="cal-nav">
        {arrow(-1, t.planner.previous, ICON.back)}
        <p className="cal-nav__label" aria-live="polite">
          {periodText(view, days, date, today)}
        </p>
        {arrow(1, t.planner.next, ICON.next)}
        <Button variant="outline" size="sm" onClick={() => onDate(today)}>
          {t.calendar.today}
        </Button>
      </div>
    </div>
  );
}

const Loading = () => (
  <Skeleton label={t.calendar.loading}>
    {[1, 2, 3, 4].map((n) => (
      <SkeletonShape key={n} kind="block" />
    ))}
  </Skeleton>
);

export function CalendarPage() {
  const { now, today } = useClock();
  const { device } = useCalendarDependencies();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [lastView, setLastView] = useState(() => device.view());
  const askedView = params.get('view');
  const view = isView(askedView) ? askedView : (lastView ?? 'month');
  const askedDate = params.get('date');
  const date = isDate(askedDate) && inReach(askedDate, today) ? askedDate : today;
  const days = daysIn(view, date);

  const paramsWith = (changes: Partial<Record<'view' | 'date' | 'event' | 'on' | 'more', string | null>>) => {
    const to = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) to.set(key, value);
      else to.delete(key);
    }
    return to;
  };
  // Without a date the calendar is the one of today, whatever day it turns into.
  const onDate = (next: string) => setParams(paramsWith({ date: next === today ? null : next }));
  const onView = (next: View) => {
    device.setView(next);
    setLastView(next);
    setParams(paramsWith({ view: next, ...(next === 'agenda' ? { date: null } : {}) }));
  };
  const eventPath = ({ id, occurrenceDate }: CalendarItem) => `/calendar?${paramsWith({ event: id, on: occurrenceDate })}`;
  const closeEvent = () => setParams(paramsWith({ event: null, on: null }), { replace: true });

  const closeMore = () => setParams(paramsWith({ more: null }), { replace: true });

  const [filter, setFilter] = useCalendarFilter();
  const [choosing, setChoosing] = useState(false);
  const [deleting, setDeleting] = useState<EventDetail | null>(null);
  const context = useFamilyContext();
  const family = context.data;
  const connections = useConnections(family).data;
  const agendas = agendasOn(connections);
  const events = useEvents(family, days[0] ?? date, days.at(-1) ?? date, today);
  const offered = useLayersOffered();
  const layers = useLayers(family, days, today, filter.layers.filter((layer) => offered.includes(layer)));
  const failedLayers = layers.filter((layer) => layer.failed);
  const all = [...withAgenda(events.data ?? [], agendas), ...layers.flatMap((layer) => layer.items)];
  // "It starts here" only for who has nothing yet, not for an empty month.
  const nothingYet = useNothingYet(family, today, events.data !== undefined && all.length === 0 && days.includes(today));

  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const wide = useWindowSizeClass() !== 'compact';
  const time = events.dataUpdatedAt ? formatDataTime(events.dataUpdatedAt) : '';
  const { refetch: readContext } = context;
  const { refetch: readEvents } = events;
  const readLayers = () => Promise.all(layers.map((layer) => layer.refetch()));
  const refetch = async () => {
    void readLayers();
    return refetchSucceeded(await Promise.all([readContext(), readEvents()]));
  };
  const onOffline = useCallback(() => snackbar({ text: t.data.offlinePull(time) }), [snackbar, time]);
  const { refresh, refreshing, announcement, failed } = useScreenRefresh({ refetch, online, onOffline, doneText: t.data.refreshed, failedText: t.data.refreshFailedShowing(time) });

  const readAgendas = useRefreshAgendas(family, connections);
  /** What the person asks for also reads the connected calendars again, and says the time of the last reading (RF-TAR-AGENDA-004 C03). */
  const refreshAll = async () => {
    await refresh();
    if (!online) return;
    const last = await readAgendas().catch(() => null);
    if (!last) return;
    await readEvents();
    if (localDate(new Date(last)) === today) snackbar({ text: t.calendar.refreshedToast(clockTime(last)) });
  };

  const waiting = isWaitingForNetwork(context) || (family != null && isWaitingForNetwork(events));
  const loadError = context.isLoadingError || events.isLoadingError || (context.isSuccess && !context.isFetching && !family);
  const memberIds = family?.members.map((m) => m.memberId) ?? [];
  const Shown = VIEW[view];
  const openId = params.get('event');
  const openDay = params.get('on');
  const editPath = `/calendar/${encodeURIComponent(openId ?? '')}/edit?${paramsWith({ event: null })}`;

  const connectLink = (
    <Link to={AGENDAS_PATH} className="mfp-button mfp-button--secondary">
      {t.calendar.connect}
    </Link>
  );

  const body = () => {
    if (family && events.data && nothingYet !== null) {
      if (nothingYet) return <EmptyState illustration={<Glyph d={ICON.calendar} />} title={t.calendar.emptyTitle} body={t.calendar.emptyBody} actions={family.isAdult ? connectLink : undefined} />;
      const props: ViewProps = { context: family, items: filtered(all, filter, memberIds), days, date, now, today, eventPath, onDate };
      return (
        <>
          <FilterChip context={family} filter={filter} agendas={agendas} onFilter={setFilter} onOpen={() => setChoosing(true)} />
          <Shown {...props} />
        </>
      );
    }
    if (waiting) return <EmptyState role="status" title={t.data.offlineAction} />;
    if (loadError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void refetch()}>{t.common.retry}</Button>} />;
    return <Loading />;
  };

  return (
    <Screen
      gap={4}
      overlays={
        family && choosing ? (
          <FilterSheet context={family} filter={filter} agendas={agendas} layers={offered} onFilter={setFilter} onClose={() => setChoosing(false)} />
        ) : family && deleting ? (
          <DeleteEvent context={family} event={deleting} today={today} onClose={() => setDeleting(null)} />
        ) : family && openId ? (
          <EventSheet
            key={`${openId} ${openDay}`}
            context={family}
            eventId={openId}
            day={openDay}
            today={today}
            title={all.filter((item) => item.id === openId).map(titleOf)[0]}
            onEdit={() => void navigate(editPath)}
            onDelete={(event) => {
              closeEvent();
              setDeleting(event);
            }}
            onAgendas={family.isAdult ? () => void navigate(AGENDAS_PATH) : undefined}
            onClose={closeEvent}
          />
        ) : family?.isAdult && params.has('more') ? (
          <MoreOptions
            connections={connections}
            today={today}
            onRefresh={() => {
              closeMore();
              void refreshAll();
            }}
            onClose={closeMore}
          />
        ) : undefined
      }
      dock={
        family?.isAdult ? (
          <ActionDock>
            <Link to={`${NEW_EVENT_PATH}?${paramsWith({ event: null, on: null })}`} className="mfp-button mfp-button--primary mfp-button--lg">
              {t.calendar.newEvent}
            </Link>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          large
          overline={family?.isAdult ? family.familyName : undefined}
          title={t.calendar.title}
          actions={
            <>
              <IconButton label={t.data.refresh} className={wide ? undefined : ASSISTIVE_ONLY} aria-disabled={refreshing || undefined} onClick={() => void refreshAll()}>
                <Glyph d={ICON.refresh} />
              </IconButton>
              <Link to="/calendar/search" className={iconButtonClass()} aria-label={t.addFood.search}>
                <Glyph d={ICON.search} />
              </Link>
              <IconButton label={t.planner.filter} disabled={!family} onClick={() => setChoosing(true)}>
                <Glyph d={ICON.filter} />
              </IconButton>
              {family?.isAdult ? (
                <IconButton label={t.planner.moreOptions} onClick={() => setParams(paramsWith({ more: '1' }))}>
                  <Glyph d={ICON.more} />
                </IconButton>
              ) : null}
            </>
          }
        />
      }
    >
      <PullToRefresh onRefresh={() => void refreshAll()} refreshing={refreshing} label={t.data.refreshing}>
        <div className="cal-page">
          <DataStatus
            refreshing={refreshing}
            offlineText={!time ? undefined : !online ? t.calendar.offline(time) : failed || events.isRefetchError ? t.data.refreshFailedShowing(time) : undefined}
            refreshingLabel={t.data.refreshing}
            announcement={announcement}
          />
          {events.data
            ? failedLayers.map(({ layer, refetch: again }) => (
                <Banner
                  key={layer}
                  tone="info"
                  actions={
                    <Button variant="secondary" size="sm" onClick={() => void again()}>
                      {t.common.retry}
                    </Button>
                  }
                >
                  {LAYER_FAILED[layer]()}
                </Banner>
              ))
            : null}
          {connections ? <StaleAgenda connections={connections} now={now} /> : null}
          <CalendarNav view={view} date={date} days={days} today={today} onView={onView} onDate={onDate} />
          {body()}
        </div>
      </PullToRefresh>
    </Screen>
  );
}
