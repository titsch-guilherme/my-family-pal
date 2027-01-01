// Task board of a day (prototype QuadroTarefas, states hoje, membro, parteEscondida, vazio, marcada, comemoracao,
// amanha, ontem, semana, filtrado, semConexao and carregando; RF-TAR-QUADRO-001 to -003, -005, -006, -009 and -010,
// RF-TAR-CHORE-005).

import {
  ASSISTIVE_ONLY,
  ActionDock,
  Avatar,
  Button,
  DataStatus,
  EmptyState,
  IconButton,
  ProgressBar,
  PullToRefresh,
  Screen,
  SegmentedControl,
  SkeletonList,
  TaskItem,
  TopBar,
  WidgetCelebration,
  formatDataTime,
  iconButtonClass,
  isWaitingForNetwork,
  refetchSucceeded,
  useOnlineStatus,
  useReducedMotion,
  useScreenRefresh,
  useSnackbar,
  useWindowSizeClass,
} from '@mfp/ui';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import {
  addDays,
  findOccurrence,
  inReach,
  isCorrectable,
  isDate,
  isDayPart,
  isEmpty,
  sectionsOf,
  WEEK_DAYS,
  weekStartOf,
  type BoardContext,
  type BoardDay,
  type DayPart,
  type MemberDay,
  type Occurrence,
  type SectionId,
} from '../../../domain/board.ts';
import { filtered, type BoardFilter } from '../../../domain/filter.ts';
import { waitingOf } from '../../../domain/stars.ts';
import { AddTask, BOX_PATH, newTaskPath } from './AddTask.tsx';
import { FilterChip, FilterSheet } from './BoardFilter.tsx';
import { BoardMenu } from './BoardMenu.tsx';
import { DeleteTask } from './DeleteTask.tsx';
import { clockTime, shortDate, weekRange } from './format.ts';
import { Glyph, ICON, taskIcon } from './icons.tsx';
import { RequestNotice } from './RequestNotice.tsx';
import { STARS_PATH } from './star-parts.tsx';
import { useKeepTask } from './task-box.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { TaskOptions, WhoDid } from './TaskSheets.tsx';
import { timerPath, type MarkOnBoard } from './TimerPage.tsx';
import { useBoard, useBoardActions, useBoardContext, useBoardFilter, useToday } from './use-board.ts';
import { useRewards } from './use-stars.ts';
import { useTimer } from './use-timer.tsx';
import { ChangeDate, PassOn } from './MoveTask.tsx';
import { nameOf, nameWithYou, starsWord, toneOf } from './view.ts';
import { WeekBoard } from './WeekBoard.tsx';
import { WhoseTasks } from './WhoseTasks.tsx';

interface View {
  readonly context: BoardContext;
  readonly date: string;
  readonly today: string;
  readonly onToggle: (occurrence: Occurrence) => void;
  readonly onOpen: (occurrence: Occurrence) => void;
}

function Task({ view: { context, date, today, onToggle, onOpen }, occurrence: o }: { readonly view: View; readonly occurrence: Occurrence }) {
  const done = o.state === 'done';
  const doneBy = done && o.completion ? nameOf(context, o.completion.countsFor) : '';
  return (
    <TaskItem
      title={o.title}
      state={done || o.state === 'skipped' ? o.state : 'todo'}
      icon={<Glyph d={taskIcon(o.icon, o.type)} />}
      tone={o.memberId ? toneOf(context, o.memberId) : undefined}
      checkLabel={o.canChange ? (done ? t.tasks.unmarkLabel(o.title) : t.tasks.mark(o.title)) : doneBy ? t.tasks.doneBy(doneBy) : date > today ? t.tasks.notYet : undefined}
      onToggle={o.canChange && o.state !== 'skipped' ? () => onToggle(o) : undefined}
      onOpen={() => onOpen(o)}
      meta={[
        o.state === 'skipped' && t.tasks.skippedMark,
        o.type === 'chore' && o.date !== null && o.date < date && (
          <>
            <Glyph d={ICON.history} />
            {t.planner.sinceDate(shortDate(o.date))}
          </>
        ),
        o.time && (
          <>
            <Glyph d={ICON.clock} />
            {clockTime(o.time)}
          </>
        ),
        // In "Livres" the mark says who it counts for (RF-TAR-CHORE-005 C02).
        !o.memberId && doneBy && t.tasks.doneBy(doneBy),
        o.durationMinutes && t.tasks.minutes(o.durationMinutes),
      ]}
      stars={o.stars > 0 ? { count: o.stars, word: starsWord(o.stars) } : undefined}
      trailing={
        o.durationMinutes && o.canChange && date === today && (o.state === 'todo' || o.state === 'pending') ? (
          <Link to={timerPath(o)} className={iconButtonClass()} aria-label={t.tasks.openTimer(o.title)}>
            <Glyph d={ICON.timer} />
          </Link>
        ) : undefined
      }
    />
  );
}

const TaskList = ({ view, occurrences }: { readonly view: View; readonly occurrences: ReadonlyArray<Occurrence> }) => (
  <ul className="tk-tasks">
    {occurrences.map((o) => (
      <Task key={o.occurrenceKey} view={view} occurrence={o} />
    ))}
  </ul>
);

const sectionTitle = (id: SectionId, isToday: boolean): string =>
  ({
    pending: t.tasks.pendingSection,
    day: isToday ? t.datePicker.today : t.menu.day,
    noDate: t.tasks.noDate,
    morning: t.planner.morning,
    afternoon: t.planner.afternoon,
    evening: t.planner.evening,
  })[id];

const CONFETTI = Array.from({ length: 12 }, (_, i) => 4 + i * 8);

/** The day is complete: the message, with confetti over it unless the device asks for less motion (RF-TAR-QUADRO-010 C03). */
function Celebration({ children }: { readonly children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <div className="tk-party">
      <WidgetCelebration title={t.tasks.allDone}>{children}</WidgetCelebration>
      {still ? null : (
        <div className="tk-party__bits" aria-hidden="true">
          {CONFETTI.map((x) => (
            <i key={x} style={{ left: `${x}%`, animationDelay: `${((x * 7) % 10) / 20}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}

function MemberGroup({ view, group, celebrating }: { readonly view: View; readonly group: MemberDay; readonly celebrating: boolean }) {
  const { context, date, today } = view;
  const { device } = useTasksDependencies();
  const { memberId, progress } = group;
  const [hidden, setHidden] = useState(() => device.hiddenParts(memberId));
  const togglePart = (part: DayPart) => {
    const next = hidden.includes(part) ? hidden.filter((p) => p !== part) : [...hidden, part];
    setHidden(next);
    device.hideParts(memberId, next);
  };
  const name = nameOf(context, memberId);
  return (
    <section className="tk-group" aria-label={t.tasks.tasksOf(name)}>
      {celebrating ? <Celebration>{t.tasks.allDoneCount(progress.done, progress.total, name)}</Celebration> : null}
      <header className="tk-group__head">
        <Avatar name={name} tone={toneOf(context, memberId)} />
        <div className="tk-group__id">
          <h2 className="tk-group__name">
            {nameWithYou(context, memberId)}
          </h2>
          <p className="tk-group__count">{t.tasks.progress(progress.done, progress.total)}</p>
        </div>
      </header>
      <ProgressBar value={progress.total ? Math.round((100 * progress.done) / progress.total) : 0} label={t.tasks.progressLabel(name, progress.done, progress.total)} />
      {sectionsOf(group.occurrences, date).map(({ id, occurrences }) => {
        const title = sectionTitle(id, date === today);
        // Another day is only looked at: its parts stay open, without the button.
        const closed = isDayPart(id) && date === today && hidden.includes(id);
        return (
          <div key={id}>
            <h3 className="tk-part">
              {isDayPart(id) && date === today ? (
                <button type="button" className="tk-part__toggle" aria-expanded={!closed} onClick={() => togglePart(id)}>
                  {title}
                  {closed ? ' ' : null}
                  {closed ? <span className="tk-part__count">· {occurrences.length === 1 ? t.tasks.taskCountOne : t.tasks.taskCount(occurrences.length)}</span> : null}
                  <Glyph d={closed ? ICON.down : ICON.up} />
                </button>
              ) : (
                title
              )}
            </h3>
            {closed ? null : <TaskList view={view} occurrences={occurrences} />}
          </div>
        );
      })}
    </section>
  );
}

function OpenTasks({ view, occurrences }: { readonly view: View; readonly occurrences: ReadonlyArray<Occurrence> }) {
  if (occurrences.length === 0) return null;
  return (
    <section className="tk-free" aria-label={t.tasks.openTasks}>
      <h2 className="tk-free__title">{t.tasks.openColumn}</h2>
      <p className="tk-free__note">{t.tasks.openHint}</p>
      <TaskList view={view} occurrences={occurrences} />
    </section>
  );
}

type Span = 'day' | 'week';

/** Moves the board a day or a week at a time; `date` is the day shown, or the first of the week. */
function DateNav({ span, date, today, onDate }: { readonly span: Span; readonly date: string; readonly today: string; readonly onDate: (date: string) => void }) {
  const step = span === 'week' ? WEEK_DAYS : 1;
  const near = span === 'week' ? null : date === today ? t.datePicker.today : date === addDays(today, 1) ? t.nutrition.tomorrow : date === addDays(today, -1) ? t.datePicker.yesterday : null;
  const isNow = date === (span === 'week' ? weekStartOf(today) : today);
  const previous = addDays(date, -step);
  const next = addDays(date, step);
  return (
    <div className="tk-datenav">
      <IconButton label={t.planner.previous} disabled={!inReach(previous, today)} onClick={() => onDate(previous)}>
        <Glyph d={ICON.back} />
      </IconButton>
      <p className="tk-datenav__label" aria-live="polite">
        {near ? (
          <>
            {near} <span>{shortDate(date)}</span>
          </>
        ) : span === 'week' ? (
          weekRange(date)
        ) : (
          shortDate(date)
        )}
      </p>
      <IconButton label={t.planner.next} disabled={!inReach(next, today)} onClick={() => onDate(next)}>
        <Glyph d={ICON.next} />
      </IconButton>
      {isNow ? null : (
        <Button variant="outline" size="sm" onClick={() => onDate(today)}>
          {t.datePicker.today}
        </Button>
      )}
    </div>
  );
}

interface DayProps {
  readonly context: BoardContext;
  /** The whole day; `filter` says what of it shows. */
  readonly day: BoardDay;
  /** The board is being read again: a task that is not in it yet can still come. */
  readonly reading: boolean;
  /** The family has no task yet. */
  readonly starting: boolean;
  readonly filter: BoardFilter;
  readonly filterChip: ReactNode;
  readonly date: string;
  readonly today: string;
  /** Occurrence whose options are open, kept in the URL: the search opens a task this way. */
  readonly openKey: string | null;
  readonly onOpenKey: (occurrenceKey: string | null) => void;
}

function Day({ context, day, reading, starting, filter, filterChip, date, today, openKey, onOpenKey }: DayProps) {
  const opened = openKey ? findOccurrence(day, openKey) : undefined;
  const snackbar = useSnackbar();
  const [whoDid, setWhoDid] = useState<Occurrence | null>(null);
  const [deleting, setDeleting] = useState<Occurrence | null>(null);
  const [moving, setMoving] = useState<{ readonly kind: 'person' | 'date'; readonly occurrence: Occurrence } | null>(null);
  const move = (kind: 'person' | 'date', occurrence: Occurrence) => () => { onOpenKey(null); setMoving({ kind, occurrence }); };
  const navigate = useNavigate();
  const { keep, dialog: keepDialog } = useKeepTask(context, today, () => void navigate(BOX_PATH));
  const { run, toggle, celebrating } = useBoardActions(context, date, today, setWhoDid);
  const { stop: stopTimer } = useTimer();
  // The timer leaves the task here to be marked, once.
  const { state, pathname, search } = useLocation();
  const toMark = (state as MarkOnBoard | null)?.mark;
  useEffect(() => {
    if (!toMark) return;
    const o = findOccurrence(day, toMark);
    // A task that is not in the board yet can still come.
    if (!o && reading) return;
    void navigate(`${pathname}${search}`, { replace: true, state: null });
    if (o && o.state !== 'done') return run({ kind: 'mark', occurrence: o });
    stopTimer();
    if (!o) snackbar({ text: t.tasks.gone });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toMark, reading]);
  // A link (a reminder, the search) can point to a task that was deleted since then.
  const missing = openKey !== null && !opened && !reading;
  useEffect(() => {
    if (!missing) return;
    snackbar({ text: t.tasks.gone });
    onOpenKey(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);
  const size = useWindowSizeClass();
  const [chosen, setMember] = useState<string | null>(null);
  // A dependent with an account has one group, and a wide screen shows every group: there is nobody to choose.
  const shown = filtered(day, filter);
  const choosing = (size === 'compact' || size === 'medium') && shown.members.length > 1;
  const member = choosing && shown.members.some((m) => m.memberId === chosen) ? chosen : null;
  const view: View = { context, date, today, onToggle: toggle, onOpen: (o) => onOpenKey(o.occurrenceKey) };
  const edit = (o: Occurrence) => void navigate(`/tasks/${encodeURIComponent(o.seriesId)}/edit?${new URLSearchParams({ task: o.occurrenceKey, ...(date === today ? {} : { date }) })}`);
  const groups = shown.members.filter((m) => member === null || m.memberId === member);

  if (starting) {
    return (
      <EmptyState
        illustration={<Glyph d={ICON.tasks} />}
        title={t.tasks.emptyTitle}
        body={
          <>
            {t.tasks.emptyRoutineLead} <strong>{t.tasks.emptyRoutineWord}</strong> {t.tasks.emptyRoutineBody} <strong>{t.tasks.emptyChoreWord}</strong> {t.tasks.emptyChoreBody}
          </>
        }
        actions={
          context.isAdult ? (
            <>
              <Link to={newTaskPath('routine')} className="mfp-button mfp-button--secondary">
                {t.tasks.createRoutine}
              </Link>
              <Link to={newTaskPath('chore')} className="mfp-button mfp-button--secondary">
                {t.tasks.createChore}
              </Link>
            </>
          ) : undefined
        }
      />
    );
  }
  return (
    <>
      {choosing ? <WhoseTasks context={context} memberIds={shown.members.map((m) => m.memberId)} member={member} onMember={setMember} everybody /> : null}
      {filterChip}
      {isCorrectable(date, today) ? <p className="tk-note">{t.tasks.pastHint}</p> : null}
      {member === null ? <OpenTasks view={view} occurrences={shown.open} /> : null}
      <div className={`tk-board${groups.length === 1 ? ' tk-board--one' : groups.length === 2 ? ' tk-board--two' : ''}`}>
        {groups.map((group) => (
          <MemberGroup key={group.memberId} view={view} group={group} celebrating={celebrating === group.memberId} />
        ))}
      </div>
      {opened ? <TaskOptions context={context} occurrence={opened} date={date} today={today} onChange={run} onWhoDid={setWhoDid} onEdit={() => edit(opened)} onKeep={() => { onOpenKey(null); keep(opened); }} onDelete={() => { onOpenKey(null); setDeleting(opened); }} onPassOn={move('person', opened)} onChangeDate={move('date', opened)} onClose={() => onOpenKey(null)} /> : null}
      {deleting ? <DeleteTask context={context} occurrence={deleting} today={today} onClose={() => setDeleting(null)} /> : null}
      {moving?.kind === 'person' ? <PassOn context={context} occurrence={moving.occurrence} today={today} onClose={() => setMoving(null)} /> : null}
      {moving?.kind === 'date' ? <ChangeDate context={context} occurrence={moving.occurrence} today={today} onClose={() => setMoving(null)} /> : null}
      {keepDialog}
      {whoDid ? <WhoDid context={context} occurrence={whoDid} onChange={run} onClose={() => setWhoDid(null)} /> : null}
    </>
  );
}

export function BoardPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const asked = params.get('date');
  const date = isDate(asked) && inReach(asked, today) ? asked : today;
  const span: Span = params.get('view') === 'week' ? 'week' : 'day';
  const change = (changes: Partial<Record<'date' | 'view' | 'task', string | null>>, replace = false) =>
    setParams(
      (now) => {
        const to = new URLSearchParams(now);
        for (const [key, value] of Object.entries(changes)) {
          if (value) to.set(key, value);
          else to.delete(key);
        }
        return to;
      },
      { replace },
    );
  // Without a date the board is the one of today, whatever day it turns into.
  const onDate = (next: string) => change({ date: next === today ? null : next, task: null });

  const [filter, setFilter] = useBoardFilter();
  const [choosing, setChoosing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState(false);
  const context = useBoardContext();
  const sunday = weekStartOf(date);
  // The service answers from 12 months back: the week cut by the limit gives way to the next one.
  const from = span === 'day' ? date : inReach(sunday, today) ? sunday : addDays(sunday, WEEK_DAYS);
  const board = useBoard(context.data, from, span === 'week' ? WEEK_DAYS : 1, today);
  // Only an adult answers a request; without the rewards the board is still whole.
  const rewards = useRewards(context.data?.isAdult ? context.data : null);
  const requests = rewards.data ? waitingOf(rewards.data) : [];
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const wide = useWindowSizeClass() !== 'compact';
  const time = board.dataUpdatedAt ? formatDataTime(board.dataUpdatedAt) : '';
  const { refetch: readContext } = context;
  const { refetch: readBoard } = board;
  const refetch = useCallback(async () => refetchSucceeded(await Promise.all([readContext(), readBoard()])), [readContext, readBoard]);
  const onOffline = useCallback(() => snackbar({ text: t.data.offlinePull(time) }), [snackbar, time]);
  const { refresh, refreshing, announcement, failed } = useScreenRefresh({ refetch, online, onOffline, doneText: t.data.refreshed, failedText: t.data.refreshFailedShowing(time) });

  const waiting = isWaitingForNetwork(context) || (context.data != null && isWaitingForNetwork(board));
  const loadError = context.isLoadingError || board.isLoadingError || (context.isSuccess && !context.isFetching && !context.data);
  const nothingToday = span === 'day' && date === today && board.data?.[0] !== undefined && isEmpty(board.data[0]);
  // Nothing today can also be a day off: only a family without a task in the days ahead is starting.
  const ahead = useBoard(nothingToday ? context.data : null, today, WEEK_DAYS, today);
  const starting = nothingToday && ahead.data !== undefined && ahead.data.every(isEmpty);
  // While the day loads, the filter already knows who the family is.
  const family = context.data ? (context.data.isAdult ? context.data.members.map((m) => m.memberId) : [context.data.memberId]) : [];
  const memberIds = board.data?.[0]?.members.map((m) => m.memberId) ?? family;
  const filtering = context.data && { context: context.data, memberIds, filter, onFilter: setFilter };
  const filterChip = filtering ? <FilterChip {...filtering} onOpen={() => setChoosing(true)} /> : null;
  const body =
    context.data && board.data?.[0] && !(nothingToday && ahead.isLoading) ? (
      span === 'week' ? (
        <WeekBoard context={context.data} days={board.data.map((day) => filtered(day, filter))} today={today} filterChip={filterChip} />
      ) : (
        <Day context={context.data} day={board.data[0]} reading={board.isFetching} starting={starting} filter={filter} filterChip={filterChip} date={date} today={today} openKey={params.get('task')} onOpenKey={(task) => change({ task }, true)} />
      )
    ) : waiting ? (
      <EmptyState role="status" title={t.data.offlineAction} />
    ) : loadError ? (
      <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void refetch()}>{t.common.retry}</Button>} />
    ) : (
      <>
        <SkeletonList className="tk-group" label={t.tasks.loading} chip={false} />
        <div aria-hidden="true" className="tk-group">
          <SkeletonList label={t.tasks.loading} chip={false} />
        </div>
      </>
    );

  return (
    <Screen
      gap={4}
      overlays={choosing && filtering ? <FilterSheet {...filtering} onClose={() => setChoosing(false)} /> : adding ? <AddTask onClose={() => setAdding(false)} /> : menu ? <BoardMenu requests={requests.length} onClose={() => setMenu(false)} /> : undefined}
      dock={
        context.data?.isAdult ? (
          <ActionDock>
            <Button size="lg" onClick={() => setAdding(true)}>{t.tasks.addTask}</Button>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          large
          overline={context.data?.familyName}
          title={t.tasks.title}
          actions={
            <>
              <IconButton label={t.data.refresh} className={wide ? undefined : ASSISTIVE_ONLY} aria-disabled={refreshing || undefined} onClick={() => void refresh()}>
                <Glyph d={ICON.refresh} />
              </IconButton>
              <Link to="/tasks/search" className={iconButtonClass()} aria-label={t.tasks.search}>
                <Glyph d={ICON.search} />
              </Link>
              <IconButton label={t.planner.filter} disabled={memberIds.length === 0} onClick={() => setChoosing(true)}>
                <Glyph d={ICON.filter} />
              </IconButton>
              {context.data?.isAdult ? (
                <IconButton label={t.planner.moreOptions} onClick={() => setMenu(true)}>
                  <Glyph d={ICON.more} />
                </IconButton>
              ) : context.data ? (
                <Link to={STARS_PATH} className={iconButtonClass()} aria-label={t.stars.mine}>
                  <Glyph d={ICON.star} />
                </Link>
              ) : null}
            </>
          }
        />
      }
    >
      <PullToRefresh onRefresh={() => void refresh()} refreshing={refreshing} label={t.data.refreshing}>
        <div className="tk-page">
          <DataStatus
            refreshing={refreshing}
            offlineText={!time ? undefined : !online ? t.tasks.offline(time) : failed || board.isRefetchError ? t.data.refreshFailedShowing(time) : undefined}
            refreshingLabel={t.data.refreshing}
            announcement={announcement}
          />
          {context.data ? <RequestNotice context={context.data} requests={requests} /> : null}
          {starting ? null : (
            <div className="tk-bar">
              <SegmentedControl<Span>
                mode="pressed"
                label={t.opsAudit.period}
                value={span}
                items={[
                  { id: 'day', label: t.menu.day },
                  { id: 'week', label: t.calendar.week },
                ]}
                onChange={(to) => change({ view: to === 'week' ? 'week' : null, task: null })}
              />
              <DateNav span={span} date={from} today={today} onDate={onDate} />
            </div>
          )}
          {body}
        </div>
      </PullToRefresh>
    </Screen>
  );
}
