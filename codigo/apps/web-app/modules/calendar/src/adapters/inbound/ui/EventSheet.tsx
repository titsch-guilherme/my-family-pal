// Details of an event (prototype Calendario, states detalhe, detalheRepete, detalheConectada, ocupado and
// dependenteEvento; RF-TAR-CALENDARIO-003 and -007).

import { Button, EmptyState, Sheet, SkeletonList, isWaitingForNetwork, useSnackbar } from '@mfp/ui';
import { useEffect, type ReactNode } from 'react';
import { daysOf, type FamilyContext } from '../../../domain/calendar.ts';
import { EventRefusedError } from '../../../domain/calendar-gateway.ts';
import type { EventDetail } from '../../../domain/event.ts';
import { capital, fullDate, listText, recurrenceText, reminderText, whenText } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { useEvent } from './use-calendar.ts';
import { nameOf } from './view.ts';

const Fact = ({ icon, children, notes = [] }: { readonly icon: string; readonly children: ReactNode; readonly notes?: ReadonlyArray<string> }) => (
  <p className="cal-fact">
    <Glyph d={icon} />
    <span className="cal-fact__text">
      {children}
      {notes.map((note) => (
        <small key={note}>{note}</small>
      ))}
    </span>
  </p>
);

/** Who gets the reminder of somebody without an account: the adults who take part or, without any, whoever created it (RN-TAR-LEMBRETE-003). */
const guardianNotes = (context: FamilyContext, { memberIds, createdBy }: EventDetail): string[] => {
  const people = context.members.filter((m) => memberIds.includes(m.memberId));
  const adults = people.filter((m) => m.isAdult && m.hasAccount !== false).map((m) => m.displayName);
  const guardian = adults.length > 0 ? listText(adults) : nameOf(context, createdBy);
  return guardian ? people.filter((m) => m.hasAccount === false).map((m) => t.calendar.reminderGoesTo(m.displayName, guardian)) : [];
};

const reminderSentence = (reminder: EventDetail['reminders'][number]) => {
  const text = reminderText(reminder);
  return t.calendar.reminderBefore(text.charAt(0).toLowerCase() + text.slice(1));
};

function Facts({ context, event, today }: { readonly context: FamilyContext; readonly event: EventDetail; readonly today: string }) {
  const { when, memberIds, location, notes, recurrence, reminders, calendar, createdBy, title } = event;
  const [day, hours] = whenText(when, today);
  const names = memberIds.map((id) => nameOf(context, id)).filter(Boolean);
  const creator = nameOf(context, createdBy);
  return (
    <>
      <Fact icon={when.allDay ? ICON.calendar : ICON.clock} notes={[hours]}>
        {day}
      </Fact>
      {recurrence ? (
        <Fact icon={ICON.repeat} notes={recurrence.until ? [t.calendar.until(fullDate(recurrence.until))] : []}>
          {capital(recurrenceText(recurrence, daysOf(when)[0]))}
        </Fact>
      ) : null}
      <Fact icon={ICON.people}>{names.length > 0 ? listText(names) : t.planner.wholeFamily}</Fact>
      {location ? <Fact icon={ICON.pin}>{location}</Fact> : null}
      {notes ? <Fact icon={ICON.note}>{notes}</Fact> : null}
      {event.canEdit
        ? reminders.map((reminder, i) => (
            <Fact key={reminder} icon={ICON.bell} notes={i === reminders.length - 1 ? guardianNotes(context, event) : []}>
              {reminderSentence(reminder)}
            </Fact>
          ))
        : null}
      {calendar && title === null ? (
        <Fact icon={ICON.lock} notes={names.length > 0 ? [t.calendar.busyNote(listText(names))] : []}>
          {t.calendar.agendaNamed(calendar.name)}
        </Fact>
      ) : calendar ? (
        <Fact icon={ICON.link} notes={[t.calendar.readOnly]}>
          {t.calendar.fromAgenda(calendar.name)}
        </Fact>
      ) : null}
      {creator ? <p className="cal-note">{event.canEdit ? t.calendar.createdBy(creator) : t.calendar.askAdult(creator)}</p> : null}
    </>
  );
}

interface SheetProps {
  readonly context: FamilyContext;
  readonly eventId: string;
  /** Original date, in one that repeats. */
  readonly day: string | null;
  readonly today: string;
  /** What the calendar already knows, while the rest arrives. */
  readonly title: string | undefined;
  readonly onEdit: () => void;
  readonly onDelete: (event: EventDetail) => void;
  /** To the connected calendars, for who may see them. */
  readonly onAgendas?: (() => void) | undefined;
  readonly onClose: () => void;
}

export function EventSheet({ context, eventId, day, today, title, onEdit, onDelete, onAgendas, onClose }: SheetProps) {
  const event = useEvent(context, eventId, day);
  const snackbar = useSnackbar();
  const { data } = event;
  // A reminder can lead to an event that somebody deleted (RF-TAR-LEMBRETE-004).
  const gone = event.error instanceof EventRefusedError && event.error.reason === 'gone';
  useEffect(() => {
    if (!gone) return;
    snackbar({ text: t.calendar.gone });
    onClose();
  }, [gone]);
  if (gone) return null;
  return (
    <Sheet
      open
      unsaved={false}
      title={data ? (data.title ?? t.calendar.busy) : (title ?? t.common.loading)}
      closeLabel={t.common.close}
      onClose={onClose}
      actions={
        data?.canEdit ? (
          <>
            <Button variant="secondary" onClick={onEdit}>
              {t.common.edit}
            </Button>
            <Button variant="text" onClick={() => onDelete(data)}>
              {t.common.delete}
            </Button>
          </>
        ) : data?.calendar && data.title !== null && onAgendas ? (
          <Button variant="secondary" onClick={onAgendas}>
            {t.calendar.seeAgendas}
          </Button>
        ) : undefined
      }
    >
      {data ? (
        <Facts context={context} event={data} today={today} />
      ) : isWaitingForNetwork(event) ? (
        <EmptyState role="status" title={t.data.offlineAction} />
      ) : event.isLoadingError ? (
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void event.refetch()}>{t.common.retry}</Button>} />
      ) : (
        <SkeletonList label={t.common.loading} chip={false} leading={false} rows={3} />
      )}
    </Sheet>
  );
}
