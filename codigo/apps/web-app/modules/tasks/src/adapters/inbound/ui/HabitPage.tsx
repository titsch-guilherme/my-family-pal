// History of a routine for one member: the month, the days in a row and the record (prototype Habito;
// RF-TAR-HABITO-001 and -002). It never says that a day was missed as a fault (DEC-1241).

import { Banner, IconButton, MonthGrid, Screen, StatGroup, TopBar, formatDataTime, iconButtonClass, useOnlineStatus, type HabitGridDay } from '@mfp/ui';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import { addDays, dateOf, weekStartOf, type BoardContext } from '../../../domain/board.ts';
import { addToMonth, HABIT_MONTHS, habitMonth, habitNote, monthOf, type HabitDayState, type HabitNote, type HabitProgress } from '../../../domain/habit.ts';
import type { TaskDetail } from '../../../domain/task.ts';
import { habitRule, monthTitle, shortWeekday, weekdaysPlural } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { NotLoaded } from './star-parts.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { keys, useBoardContext, useToday } from './use-board.ts';
import { nameOf } from './view.ts';

export const habitPath = (seriesId: string, memberId: string) => `/tasks/${encodeURIComponent(seriesId)}/history?${new URLSearchParams({ member: memberId })}`;

/** A month of a habit. `memberId` `null` reads nothing. */
export function useHabit(context: BoardContext | null | undefined, seriesId: string, memberId: string | null, month: string, today: string) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: keys.habit(familyId, seriesId, memberId ?? '', month, today),
    queryFn: ({ signal }) => gateway.getHabit({ familyId, seriesId, memberId: memberId ?? '', month, today }, { signal }),
    enabled: familyId !== '' && memberId !== null,
    staleTime: 0,
    // The month before stays on screen until the next one arrives.
    placeholderData: keepPreviousData,
  });
}

const noteText = (note: HabitNote): string => {
  // "Só as segundas…" has no form for a list that starts on a Saturday or a Sunday.
  if (note.kind === 'onlyDays') return note.weekdays.every((d) => d === 'SA' || d === 'SU') ? t.habit.legend : t.habit.onlyDays(weekdaysPlural(note.weekdays));
  return t.habit[note.kind];
};

const DAY_LABEL: Readonly<Record<HabitDayState | 'off', (day: string) => string>> = {
  done: (day) => t.habit.dayDone(day),
  partial: (day) => t.habit.dayPartial(day),
  skipped: (day) => t.habit.daySkipped(day),
  blank: (day) => t.habit.dayMissed(day),
  planned: (day) => t.habit.dayMissed(day),
  off: (day) => t.habit.day(day),
};

function Month({ habit, month, today }: { readonly habit: HabitProgress; readonly month: string; readonly today: string }) {
  const first = `${month}-01`;
  const sunday = weekStartOf(first);
  const count = new Date(dateOf(first).getFullYear(), dateOf(first).getMonth() + 1, 0).getDate();
  const states = new Map(habit.days.map((d) => [d.date, d.state]));
  const days = Array.from({ length: count }, (_, i) => {
    const date = addDays(first, i);
    const state = date > today ? 'off' : (states.get(date) ?? 'off');
    const shown: HabitGridDay['state'] = state === 'partial' || state === 'planned' ? 'blank' : state;
    return { number: i + 1, today: date === today, label: DAY_LABEL[state](String(i + 1)), state: shown };
  });
  return <MonthGrid variant="habit" label={monthTitle(month)} weekdays={Array.from({ length: 7 }, (_, i) => shortWeekday(addDays(sunday, i)))} offset={dateOf(first).getDay()} days={days} />;
}

const inARow = (n: number) => (n === 0 ? '0' : <>{n} <small>{n === 1 ? t.habit.inARowOne : t.habit.inARow}</small></>);
const inMonth = (n: number) => (n === 0 ? t.habit.days(0) : <>{n} <small>{n === 1 ? t.menu.day.toLowerCase() : t.planner.unitDays}</small></>);

interface HabitProps {
  readonly habit: HabitProgress;
  readonly task: TaskDetail | undefined;
  /** The month on screen. */
  readonly month: string;
  /** The month asked for, which can still be on its way: the arrows go on from it. */
  readonly asked: string;
  readonly today: string;
  readonly onMonth: (month: string) => void;
}

function Habit({ habit, task, month, asked, today, onMonth }: HabitProps) {
  const now = monthOf(today);
  return (
    <>
      <StatGroup
        className="tk-stats"
        stats={[
          { label: t.home.widgetStreak, value: inARow(habit.streak) },
          { label: t.assistant.view.record, value: habit.record },
          { label: t.habit.inTheMonth, value: inMonth(habit.doneDays) },
        ]}
      />
      <section className="tk-block">
        <div className="tk-datenav tk-datenav--wide">
          <IconButton label={t.datePicker.previousMonth} disabled={asked <= addToMonth(now, -HABIT_MONTHS)} onClick={() => onMonth(addToMonth(asked, -1))}>
            <Glyph d={ICON.back} />
          </IconButton>
          <p className="tk-datenav__label" aria-live="polite">
            {monthTitle(month)}
          </p>
          <IconButton label={t.datePicker.nextMonth} disabled={asked >= now} onClick={() => onMonth(addToMonth(asked, 1))}>
            <Glyph d={ICON.next} />
          </IconButton>
        </div>
        <Month habit={habit} month={month} today={today} />
      </section>
      <p className="tk-note">{noteText(habitNote(habit, task, month, today))}</p>
    </>
  );
}

/** `/tasks/:seriesId/history?member=&month=`. */
export function HabitPage() {
  const today = useToday();
  const { seriesId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const { gateway } = useTasksDependencies();
  const online = useOnlineStatus();
  const client = useQueryClient();
  const context = useBoardContext();
  const { data: family } = context;
  // A dependent sees only their own (RN-TAR-HABITO-006).
  const asked = params.get('member');
  const memberId = family ? (family.isAdult && family.members.some((m) => m.memberId === asked) ? (asked as string) : family.memberId) : null;
  const month = habitMonth(params.get('month'), today);
  const habit = useHabit(family, seriesId, memberId, month, today);
  const familyId = family?.familyId ?? '';
  const task = useQuery({ queryKey: keys.task(familyId, seriesId, today), queryFn: ({ signal }) => gateway.getTask({ familyId, seriesId, today }, { signal }), enabled: familyId !== '' });
  const onMonth = (next: string) =>
    setParams((now) => {
      const to = new URLSearchParams(now);
      if (next === monthOf(today)) to.delete('month');
      else to.set('month', next);
      return to;
    }, { replace: true });

  const whose = family && memberId && (memberId === family.memberId ? t.habit.yours : t.habit.routineOf(nameOf(family, memberId)));
  // While another month is read, the numbers are the ones of the month on screen.
  const shown = habit.isPlaceholderData && habit.data?.days[0] ? monthOf(habit.data.days[0].date) : month;
  // Without a connection it stays there, with the time of what is on screen.
  const readAt = (memberId && client.getQueryState(keys.habit(familyId, seriesId, memberId, shown, today))?.dataUpdatedAt) || habit.dataUpdatedAt;
  return (
    <Screen
      centered
      gap={4}
      topBar={
        <TopBar
          title={habit.data?.title ?? task.data?.title ?? t.stars.history}
          overline={[whose, task.data && habitRule(task.data)].filter(Boolean).join(' · ') || undefined}
          navigation={
            <Link to="/tasks" className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      {family && habit.data ? (
        <>
          {!online ? (
            <Banner tone="info" icon={<span className="mfp-banner__icon"><Glyph d={ICON.offline} /></span>}>
              {t.habit.offline(formatDataTime(readAt))}
            </Banner>
          ) : null}
          <Habit habit={habit.data} task={task.data} month={shown} asked={online ? month : shown} today={today} onMonth={onMonth} />
        </>
      ) : (
        <NotLoaded context={context} reads={[habit]} />
      )}
    </Screen>
  );
}
