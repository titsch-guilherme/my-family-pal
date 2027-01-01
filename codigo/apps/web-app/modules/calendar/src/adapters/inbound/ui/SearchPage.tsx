// Search of an event by its title, place or notes (prototype Calendario, states busca and buscaVazia; RF-TAR-CALENDARIO-005).

import { Button, EmptyState, Field, SkeletonList, isWaitingForNetwork } from '@mfp/ui';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { daysOf, keyOf, type CalendarItem, type FamilyContext } from '../../../domain/calendar.ts';
import { SEARCH_MAX, SEARCH_MIN, splitFound, type FoundDay } from '../../../domain/search.ts';
import './calendar.css';
import { EventLine } from './EventLine.tsx';
import { dayMonth, shortDate } from './format.ts';
import { FormShell } from './FormShell.tsx';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { useClock, useEventSearch, useFamilyContext } from './use-calendar.ts';

interface GroupProps {
  readonly title: string;
  readonly days: ReadonlyArray<FoundDay>;
  readonly context: FamilyContext;
  readonly now: Date;
  readonly today: string;
}

/** Opens over the calendar on the day of the event, so closing the details stays near it. */
const eventPath = ({ id, occurrenceDate, when }: CalendarItem): string =>
  `/calendar?${new URLSearchParams({ date: daysOf(when)[0], event: id, ...(occurrenceDate ? { on: occurrenceDate } : {}) })}`;

const Group = ({ title, days, ...line }: GroupProps) =>
  days.length === 0 ? null : (
    <section className="cal-found" aria-label={title}>
      <h2 className="cal-dayhead">{title}</h2>
      <div className="cal-list">
        {days.map(({ date, items }) => (
          <div key={date} className="cal-list">
            <h3 className="cal-dayhead">
              <span>{date === line.today ? t.planner.todayDate(dayMonth(date, line.today)) : shortDate(date, line.today)}</span>
            </h3>
            <ul className="cal-list">
              {items.map((item) => (
                <li key={keyOf(item)}>
                  <EventLine item={item} eventPath={eventPath} {...line} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );

export function SearchPage() {
  const { now, today } = useClock();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  // The address follows the field, never the other way around: it changes later, and would take back what was just typed.
  const [text, setText] = useState(() => params.get('q') ?? '');
  const type = (typed: string) => {
    setText(typed);
    setParams(typed ? { q: typed } : {}, { replace: true });
  };
  const context = useFamilyContext();
  const { found, asked } = useEventSearch(context.data, text, today);

  const results = () => {
    if (asked.length < SEARCH_MIN) return null;
    if (context.data && found.data) {
      if (found.data.length === 0) return <EmptyState role="status" illustration={<Glyph d={ICON.search} />} title={t.calendar.searchEmpty} body={t.calendar.searchEmptyBody} />;
      const { upcoming, past } = splitFound(found.data, now);
      const line = { context: context.data, now, today };
      return (
        <>
          <Group title={t.calendar.upcoming} days={upcoming} {...line} />
          <Group title={t.calendar.past} days={past} {...line} />
        </>
      );
    }
    if (isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(found))) return <EmptyState role="status" title={t.data.offlineAction} />;
    if (context.isLoadingError || found.isLoadingError || (context.isSuccess && !context.isFetching && !context.data)) {
      const retry = () => void Promise.all([context.refetch(), ...(context.data ? [found.refetch()] : [])]);
      return <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={retry}>{t.common.retry}</Button>} />;
    }
    return <SkeletonList label={t.calendar.loading} chip={false} />;
  };

  return (
    <FormShell title={t.calendar.search} onBack={() => void navigate('/calendar')}>
      <Field
        type="search"
        label={t.addFood.search}
        placeholder={t.calendar.searchHint}
        leading={<Glyph d={ICON.search} />}
        maxLength={SEARCH_MAX}
        autoFocus
        value={text}
        onChange={(e) => type(e.target.value)}
      />
      {results()}
    </FormShell>
  );
}
