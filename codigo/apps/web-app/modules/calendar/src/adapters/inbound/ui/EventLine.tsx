// One line of the calendar, in a list or in a column of the week.

import { EventItemContent, eventItemClass, type EventLook } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import { daysOf, isLayer, isOver, type CalendarItem, type FamilyContext, type ItemKind, type Meal } from '../../../domain/calendar.ts';
import { clockTime, listText, rangeText } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { nameOf, peopleOf, toneOf } from './view.ts';

const MEAL: Readonly<Record<Meal, () => string>> = {
  breakfast: () => t.nutrition.breakfast,
  lunch: () => t.nutrition.lunch,
  afternoon_snack: () => t.nutrition.afternoonSnack,
  dinner: () => t.nutrition.dinner,
  late_snack: () => t.nutrition.lateSnack,
};

const isBusy = ({ kind, title }: CalendarItem) => kind === 'external' && title === null;
export const titleOf = (item: Pick<CalendarItem, 'title'>): string => item.title ?? t.calendar.busy;

export const lookOf = (context: FamilyContext, item: CalendarItem): EventLook => ({
  tone: item.memberIds[0] ? toneOf(context, item.memberIds[0]) : undefined,
  layer: isLayer(item),
  busy: isBusy(item),
});

/** What the item is, when it comes from another module. */
const layerText = ({ kind, meal }: CalendarItem): readonly [string, string] | null => {
  const layers: Partial<Record<ItemKind, () => readonly [string, string]>> = {
    chore: () => [ICON.chore, t.planner.choreKind],
    meal: () => [ICON.meal, MEAL[meal ?? 'lunch']()],
    workout: () => [ICON.workout, t.nav.workoutsSection],
  };
  return layers[kind]?.() ?? null;
};

/** A layer opens in its own module; an event, over the calendar. */
const pathOf = (item: CalendarItem, eventPath: (item: CalendarItem) => string, today: string): string => {
  const [day] = daysOf(item.when);
  switch (item.kind) {
    case 'chore':
      return `/tasks?${new URLSearchParams({ ...(day === today ? {} : { date: day }), ...(item.occurrenceKey ? { task: item.occurrenceKey } : {}) })}`;
    case 'meal':
      return `/menu/meal?${new URLSearchParams({ date: day, meal: item.meal ?? 'lunch' })}`;
    case 'workout':
      return routes.workouts.root();
    default:
      return eventPath(item);
  }
};

const facts = (context: FamilyContext, item: CalendarItem, stacked: boolean, today: string): ReactNode => {
  const { when, memberIds, location } = item;
  const [first, last] = daysOf(when);
  const layer = layerText(item);
  const parts: ReadonlyArray<ReactNode> = [
    layer && (
      <>
        <Glyph d={layer[0]} />
        {layer[1]}
      </>
    ),
    !layer && !stacked && (first !== last ? rangeText(first, last, today) : when.allDay && t.calendar.allDay),
    !layer && memberIds.length === 0 && t.planner.wholeFamily,
    !stacked && location,
    !isBusy(item) && !stacked && item.agenda,
    isBusy(item) && listText(memberIds.map((id) => nameOf(context, id)).filter(Boolean)),
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? ' · ' : null}
      {part}
    </Fragment>
  ));
};

export interface LineProps {
  readonly context: FamilyContext;
  readonly item: CalendarItem;
  readonly now: Date;
  readonly today: string;
  readonly stacked?: boolean;
  readonly eventPath: (item: CalendarItem) => string;
}

export function EventLine({ context, item, now, today, stacked = false, eventPath }: LineProps) {
  const { when } = item;
  const people = stacked && isBusy(item) ? [] : peopleOf(context, item.memberIds);
  const start = when.allDay ? '' : clockTime(when.start);
  const end = when.allDay || !when.end ? undefined : clockTime(when.end);
  return (
    <Link to={pathOf(item, eventPath, today)} className={eventItemClass({ ...lookOf(context, item), variant: stacked ? 'stacked' : 'list', allDay: when.allDay, past: isOver(item, now) })}>
      <EventItemContent
        variant={stacked ? 'stacked' : 'list'}
        title={titleOf(item)}
        {...(when.allDay ? {} : { time: { start, end, label: end ? t.planner.timeRange(start, end) : start } })}
        meta={facts(context, item, stacked, today)}
        people={people}
        peopleLabel={listText(people.map((p) => p.name))}
      />
    </Link>
  );
}
