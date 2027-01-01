// The three views (prototype Calendario, states mes, mesDia, semana and agenda; RF-TAR-CALENDARIO-001).

import { MonthGrid, useWindowSizeClass } from '@mfp/ui';
import { itemsOn, keyOf, type CalendarItem, type FamilyContext } from '../../../domain/calendar.ts';
import { monthOf } from '../../../domain/dates.ts';
import { EventLine, lookOf, titleOf } from './EventLine.tsx';
import { clockTime, dayMonth, dayName, dayNumber, dayTitle, monthTitle, shortWeekday, weekdayTitle } from './format.ts';
import { t } from './texts.ts';

export interface ViewProps {
  readonly context: FamilyContext;
  readonly items: ReadonlyArray<CalendarItem>;
  readonly days: ReadonlyArray<string>;
  /** The day chosen. */
  readonly date: string;
  readonly now: Date;
  readonly today: string;
  readonly eventPath: (item: CalendarItem) => string;
  readonly onDate: (date: string) => void;
}

const useWide = () => {
  const size = useWindowSizeClass();
  return size !== 'compact' && size !== 'medium';
};

type LinesProps = Omit<ViewProps, 'days' | 'date' | 'onDate' | 'items'> & { readonly items: ReadonlyArray<CalendarItem>; readonly stacked?: boolean };

const Lines = ({ items, ...line }: LinesProps) =>
  items.length === 0 ? (
    <p className="cal-note">{t.calendar.noEvents}</p>
  ) : (
    <ul className="cal-list">
      {items.map((item) => (
        <li key={keyOf(item)}>
          <EventLine item={item} {...line} />
        </li>
      ))}
    </ul>
  );

/** A day with its lines; in the week, today keeps its weekday. */
function DaySection({ day, weekday = false, items, ...line }: Omit<LinesProps, 'stacked'> & { readonly day: string; readonly weekday?: boolean }) {
  const isToday = day === line.today;
  const name = weekdayTitle(day);
  return (
    <section className="cal-list" aria-label={dayTitle(day)} aria-current={isToday ? 'date' : undefined}>
      <h2 className="cal-dayhead">
        {isToday ? (weekday ? t.planner.todayDate(name.toLowerCase()) : t.calendar.today) : name} <span>{dayMonth(day, line.today)}</span>
      </h2>
      <Lines items={itemsOn(items, day)} {...line} />
    </section>
  );
}

const countText = (day: string, count: number): string => (count === 0 ? t.calendar.dayNoEvents(dayName(day)) : count === 1 ? t.calendar.dayOneEvent(dayName(day)) : t.calendar.dayEvents(dayName(day), count));

export function MonthView({ days, date, onDate, ...props }: ViewProps) {
  const { context, items, today } = props;
  const wide = useWide();
  const cells = days.map((day) => {
    const outside = monthOf(day) !== monthOf(date);
    const list = outside ? [] : itemsOn(items, day);
    return {
      date: day,
      number: dayNumber(day),
      outside,
      today: day === today,
      // The days that only complete the week do not say what they have: choosing one opens its month.
      label: outside ? dayName(day) : countText(day, list.length),
      events: list.map((item) => ({ id: keyOf(item), text: `${item.when.allDay ? '' : `${clockTime(item.when.start)} `}${titleOf(item)}`, look: lookOf(context, item) })),
    };
  });
  return (
    <div className="cal-month">
      <MonthGrid label={monthTitle(date)} weekdays={days.slice(0, 7).map(shortWeekday)} days={cells} selected={date} onSelect={onDate} titles={wide} />
      <DaySection day={date} {...props} />
    </div>
  );
}

export function WeekView({ days, date: _date, onDate: _onDate, ...props }: ViewProps) {
  const wide = useWide();
  const { items, today } = props;
  if (!wide) {
    return (
      <div className="cal-week">
        {days.map((day) => (
          <DaySection key={day} day={day} weekday {...props} />
        ))}
      </div>
    );
  }
  return (
    <div className="cal-week">
      {days.map((day) => (
        <section key={day} className="cal-list" aria-label={dayTitle(day)} aria-current={day === today ? 'date' : undefined}>
          <h2 className="cal-dayhead" aria-hidden="true">
            <span>{shortWeekday(day)}</span>
            {dayNumber(day)}
          </h2>
          <Lines {...props} stacked items={itemsOn(items, day)} />
        </section>
      ))}
    </div>
  );
}

/** Only the days that have something. */
export function AgendaView({ days, date: _date, onDate: _onDate, ...props }: ViewProps) {
  const busy = days.filter((day) => itemsOn(props.items, day).length > 0);
  if (busy.length === 0) return <p className="cal-note">{t.calendar.noEvents}</p>;
  return (
    <div className="cal-agenda">
      {busy.map((day) => (
        <DaySection key={day} day={day} {...props} />
      ))}
    </div>
  );
}
