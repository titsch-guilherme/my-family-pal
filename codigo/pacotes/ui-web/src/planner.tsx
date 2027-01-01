// Components of the tasks and calendar screens (module 08) over the `mfp-*` classes of mfp-components.css: TaskItem,
// EventItem and MonthGrid (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in 11-especificacoes/00-design-system/<Name>/web-app.md).
// Texts always come from the caller (catalog); nothing here is hard-coded copy.

import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { AvatarStack, type AvatarStackPerson, type AvatarTone } from './display.tsx';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

function Mark({ d, filled }: { readonly d: string; readonly filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export type TaskItemState = 'todo' | 'done' | 'skipped';

export interface TaskItemProps {
  readonly title: string;
  readonly state?: TaskItemState;
  /** Decorative icon, in the member's tone. */
  readonly icon?: ReactNode;
  /** Same tone as the member's avatar; an open task has none. */
  readonly tone?: AvatarTone | undefined;
  /**
   * Name of the circle: what it does ("Marcar Levar o lixo como feita") or, without `onToggle`, why it does nothing.
   * Without a name and without `onToggle` the circle is only drawn.
   */
  readonly checkLabel?: string | undefined;
  /** One tap on the circle marks or unmarks it. Without it the circle has no action (a day still to come). */
  readonly onToggle?: (() => void) | undefined;
  /** Opens the options of the task. */
  readonly onOpen?: (() => void) | undefined;
  /** Short facts under the title, in order; empty ones are left out. */
  readonly meta?: ReadonlyArray<ReactNode>;
  readonly stars?: { readonly count: number; readonly word: string } | undefined;
  /** Facts that come after the stars. */
  readonly note?: ReactNode;
  readonly trailing?: ReactNode;
}

/** An occurrence of a task (`li`, inside a `ul`): the circle marks it, the text opens its options. */
export function TaskItem({ title, state = 'todo', icon, tone, checkLabel, onToggle, onOpen, meta = [], stars, note, trailing }: TaskItemProps) {
  const facts = meta.filter(Boolean);
  const circle = (
    <span className="mfp-task-item__circle">{state === 'done' ? <Mark d="M5 12.5l4.5 4.5L19 7" /> : state === 'skipped' ? <Mark d="M5 12h14" /> : null}</span>
  );
  const text = (
    <>
      <span className="mfp-task-item__title">{title}</span>
      {facts.length > 0 || stars || note ? (
        <span className="mfp-task-item__meta">
          {facts.map((fact, index) => (
            <span key={index}>{fact}</span>
          ))}
          {stars ? (
            <span className="mfp-task-item__stars">
              <Mark d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" filled />
              {stars.count}
              <span className="mfp-visually-hidden"> {stars.word}</span>
            </span>
          ) : null}
          {note ? <span>{note}</span> : null}
        </span>
      ) : null}
    </>
  );
  return (
    <li className={cx('mfp-task-item', tone && `mfp-task-item--tone-${tone}`, state !== 'todo' && `mfp-task-item--${state}`)}>
      {onToggle ? (
        <button type="button" className="mfp-task-item__check" role="checkbox" aria-checked={state === 'done'} aria-label={checkLabel} onClick={onToggle}>
          {circle}
        </button>
      ) : (
        <span className="mfp-task-item__check" {...(checkLabel ? { role: 'img', 'aria-disabled': true, 'aria-label': checkLabel } : { 'aria-hidden': true })}>
          {circle}
        </span>
      )}
      {icon ? (
        <span className="mfp-task-item__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {onOpen ? (
        <button type="button" className="mfp-task-item__text" onClick={onOpen}>
          {text}
        </button>
      ) : (
        <span className="mfp-task-item__text">{text}</span>
      )}
      {trailing ? <span className="mfp-task-item__trailing">{trailing}</span> : null}
    </li>
  );
}

export interface EventLook {
  /** `stacked`: in a column of the week. `chip`: one line inside a day of the month. */
  readonly variant?: 'list' | 'stacked' | 'chip';
  /** Tone of the first person taking part; the whole family has none. */
  readonly tone?: AvatarTone | undefined;
  /** Something of another module, read only. */
  readonly layer?: boolean;
  /** A connected agenda that shows only the time. */
  readonly busy?: boolean;
  readonly allDay?: boolean;
  readonly past?: boolean;
}

/** Classes of an event; the caller picks the element (a link, almost always). */
export const eventItemClass = ({ variant = 'list', tone, layer, busy, allDay, past }: EventLook): string =>
  cx(
    'mfp-event-item',
    tone && `mfp-event-item--tone-${tone}`,
    variant !== 'list' && `mfp-event-item--${variant}`,
    layer ? 'mfp-event-item--layer' : busy && 'mfp-event-item--busy',
    variant !== 'chip' && allDay && !layer && 'mfp-event-item--all-day',
    variant !== 'chip' && past && 'mfp-event-item--past',
  );

export interface EventItemContentProps {
  readonly variant?: 'list' | 'stacked';
  readonly title: string;
  /** `label` is what a screen reader says instead ("14h às 15h"). */
  readonly time?: { readonly start: string; readonly end?: string | undefined; readonly label: string } | undefined;
  /** Facts under the title. */
  readonly meta?: ReactNode;
  /** Who takes part; without it, nobody is drawn (the whole family). */
  readonly people?: ReadonlyArray<AvatarStackPerson>;
  /** Their names, for the screen reader. */
  readonly peopleLabel?: string;
}

/** What goes inside an element with `eventItemClass`. */
export function EventItemContent({ variant = 'list', title, time, meta, people = [], peopleLabel }: EventItemContentProps) {
  return (
    <>
      {time ? (
        <span className="mfp-event-item__time">
          <span aria-hidden="true">
            {time.start} {time.end ? <small>{variant === 'stacked' ? `– ${time.end}` : time.end}</small> : null}
          </span>
          <span className="mfp-visually-hidden">{time.label}</span>
        </span>
      ) : null}
      <span className="mfp-event-item__content">
        <span className="mfp-event-item__title">{title}</span>
        {meta ? <span className="mfp-event-item__meta">{meta}</span> : null}
      </span>
      {people.length > 0 ? (
        <span className="mfp-event-item__who">
          <AvatarStack people={people} label={peopleLabel ?? people.map((p) => p.name).join(', ')} />
        </span>
      ) : null}
    </>
  );
}

export type HabitDayState = 'done' | 'skipped' | 'blank' | 'off';

export interface HabitGridDay {
  readonly number: number;
  /** `off`: not planned, or still to come. */
  readonly state: HabitDayState;
  readonly today?: boolean;
  /** What a screen reader says: the day with what it has. */
  readonly label: string;
}

export interface EventGridEvent {
  readonly id: string;
  /** One line: the hour and the title. */
  readonly text: string;
  readonly look: Pick<EventLook, 'tone' | 'layer' | 'busy'>;
}

export interface EventGridDay {
  /** ISO date. */
  readonly date: string;
  readonly number: number;
  /** Of the month before or after, only to complete the week. */
  readonly outside?: boolean;
  readonly today?: boolean;
  readonly events: ReadonlyArray<EventGridEvent>;
  /** What a screen reader says: the day with how many events it has. */
  readonly label: string;
}

interface GridNames {
  /** The month, by its name. */
  readonly label: string;
  /** The seven short names, from the first day of the week. */
  readonly weekdays: ReadonlyArray<string>;
}

export interface HabitGridProps extends GridNames {
  readonly variant: 'habit';
  /** Empty places before day 1. */
  readonly offset: number;
  readonly days: ReadonlyArray<HabitGridDay>;
}

export interface EventGridProps extends GridNames {
  readonly variant?: 'events';
  /** Whole weeks. */
  readonly days: ReadonlyArray<EventGridDay>;
  /** The day chosen (ISO). */
  readonly selected: string;
  readonly onSelect: (date: string) => void;
  /** Titles inside the days, on wide screens; otherwise only dots. */
  readonly titles?: boolean;
}

export type MonthGridProps = HabitGridProps | EventGridProps;

const weeksOf = <T,>(cells: ReadonlyArray<T>): T[][] => Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));

const Weekdays = ({ names }: { readonly names: ReadonlyArray<string> }) => (
  <div className="mfp-month-grid__weekdays" role="row">
    {names.map((name) => (
      <span key={name} role="columnheader">
        {name}
      </span>
    ))}
  </div>
);

const DOTS = 3;
const TITLES = 2;

function DayEvents({ events, titles }: { readonly events: ReadonlyArray<EventGridEvent>; readonly titles: boolean }) {
  const extra = events.length - (titles ? TITLES : DOTS);
  if (titles) {
    return (
      <span className="mfp-month-grid__events" aria-hidden="true">
        {events.slice(0, TITLES).map(({ id, text, look }) => (
          <span key={id} className={eventItemClass({ ...look, variant: 'chip' })}>
            {text}
          </span>
        ))}
        {extra > 0 ? <span className="mfp-month-grid__more">+{extra}</span> : null}
      </span>
    );
  }
  return (
    <span className="mfp-month-grid__dots" aria-hidden="true">
      {events.slice(0, DOTS).map(({ id, look: { tone } }) => (
        <span key={id} className={cx('mfp-month-grid__dot', tone && `mfp-month-grid__dot--tone-${tone}`)} />
      ))}
      {extra > 0 ? <span>+{extra}</span> : null}
    </span>
  );
}

const STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** One stop of the Tab key; the arrows go by day and by week. */
function EventGrid({ label, weekdays, days, selected, onSelect, titles = false }: EventGridProps) {
  const root = useRef<HTMLDivElement>(null);
  const stop = days.some((d) => d.date === selected) ? selected : days.find((d) => !d.outside)?.date;
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const buttons = [...(root.current?.querySelectorAll('button') ?? [])];
    buttons[buttons.indexOf(event.currentTarget) + step]?.focus();
  };
  return (
    <div ref={root} className="mfp-month-grid" role="grid" aria-label={label}>
      <Weekdays names={weekdays} />
      {weeksOf(days).map((week) => (
        <div key={week[0]?.date} className="mfp-month-grid__week" role="row">
          {week.map((day) => (
            <button
              key={day.date}
              type="button"
              role="gridcell"
              className={cx('mfp-month-grid__day', day.outside && 'mfp-month-grid__day--outside')}
              tabIndex={day.date === stop ? 0 : -1}
              aria-current={day.today ? 'date' : undefined}
              aria-selected={day.date === selected}
              aria-label={day.label}
              onClick={() => onSelect(day.date)}
              onKeyDown={onKeyDown}
            >
              <span className="mfp-month-grid__number">{day.number}</span>
              <DayEvents events={day.events} titles={titles} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The days of a habit only show: there is nothing to choose in them. */
function HabitGrid({ label, weekdays, offset, days }: HabitGridProps) {
  const cells: Array<HabitGridDay | null> = [...Array.from({ length: offset }, () => null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return (
    <div className="mfp-month-grid mfp-month-grid--habit" role="grid" aria-label={label}>
      <Weekdays names={weekdays} />
      {weeksOf(cells).map((week, i) => (
        <div key={i} className="mfp-month-grid__week" role="row">
          {week.map((day, j) =>
            day ? (
              <span key={j} role="gridcell" className={cx('mfp-month-grid__day', day.state !== 'blank' && `mfp-month-grid__day--${day.state}`)} aria-current={day.today ? 'date' : undefined} aria-label={day.label}>
                <span className="mfp-month-grid__number">{day.number}</span>
              </span>
            ) : (
              <span key={j} role="gridcell" className="mfp-month-grid__day mfp-month-grid__day--outside" />
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/** A month in seven columns: with events, to choose a day, or with the days of a habit. */
export const MonthGrid = (props: MonthGridProps) => (props.variant === 'habit' ? <HabitGrid {...props} /> : <EventGrid {...props} />);
