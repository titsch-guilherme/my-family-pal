// Creates and changes an event (prototype FormularioEvento; RF-TAR-CALENDARIO-002 and -003).

import { ActionDock, Banner, Button, Dialog, EmptyState, SkeletonList, isWaitingForNetwork, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { inReach, type FamilyContext } from '../../../domain/calendar.ts';
import { EventRefusedError } from '../../../domain/calendar-gateway.ts';
import { addDays, isDate, timeZoneOfDevice } from '../../../domain/dates.ts';
import { changesOf, changesRepetition, conflictOf, emptyForm, formOf, newEventOf, validate, type EventForm } from '../../../domain/event-form.ts';
import type { EventDetail, Scope } from '../../../domain/event.ts';
import './calendar.css';
import { Details, Reminders, Title, When, Who } from './EventFormFields.tsx';
import { clockTime, dayMonth, fullDate, recurrenceText } from './format.ts';
import { FORM_ID, FormShell } from './FormShell.tsx';
import { OFFLINE, WARNING } from './icons.tsx';
import { t } from './texts.ts';
import { useClock, useEventCommand, useEvents, useEventToEdit, useFamilyContext } from './use-calendar.ts';
import { nameOf } from './view.ts';

/** Where the person came from: the same view, on the day given. */
const calendarAt = (params: URLSearchParams, date: string | null, today: string): string => {
  const to = new URLSearchParams();
  const view = params.get('view');
  if (view) to.set('view', view);
  if (isDate(date) && date !== today && inReach(date, today)) to.set('date', date);
  return to.size > 0 ? `/calendar?${to}` : '/calendar';
};

/** Somebody who takes part is already busy: it warns and lets it be saved (RN-TAR-CALENDARIO-006). */
function Overlap({ context, form, eventId, today }: { readonly context: FamilyContext; readonly form: EventForm; readonly eventId: string | undefined; readonly today: string }) {
  const { startDate, endDate, allDay, memberIds } = form;
  const last = endDate > addDays(startDate, 41) ? addDays(startDate, 41) : endDate;
  const events = useEvents(context, startDate, last, today, !allDay && memberIds.length > 0 && endDate >= startDate);
  const conflict = conflictOf(form, events.data ?? [], eventId, context);
  if (!conflict) return null;
  const { memberId, item } = conflict;
  if (item.when.allDay || !item.when.end) return null;
  const name = nameOf(context, memberId);
  const hours = [clockTime(item.when.start), clockTime(item.when.end)] as const;
  return (
    <Banner tone="warning" icon={WARNING} title={t.eventForm.overlapTitle}>
      {item.title === null ? t.eventForm.overlapBusy(name, ...hours) : t.eventForm.overlapBody(name, item.title, ...hours)}
    </Banner>
  );
}

interface FormProps {
  readonly context: FamilyContext;
  readonly today: string;
  readonly initial: EventForm;
  /** The event being changed; without it, a new one. */
  readonly event?: EventDetail;
  readonly read: () => Promise<EventDetail>;
  readonly backTo: (date?: string) => string;
}

function FormScreen({ context, today, initial: opened, event, read, backTo }: FormProps) {
  // As it opened: the clock moves on, and the blank form of an hour later is not something the person changed.
  const [initial] = useState(opened);
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const command = useEventCommand(context);
  const [form, setForm] = useState(initial);
  const [tried, setTried] = useState(0);
  const [offline, setOffline] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [asking, setAsking] = useState<'leave' | 'scope' | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Takes whoever tried to save to the first field that is missing.
    if (tried > 0) root.current?.querySelector('.mfp-field__error')?.parentElement?.querySelector<HTMLElement>('input, button')?.focus();
  }, [tried]);

  const problems = validate(form, event ? initial : undefined);
  const errors = tried > 0 ? problems : [];
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const zone = timeZoneOfDevice();
  const close = () => setAsking(null);
  const leave = (date?: string) => void navigate(backTo(date), { replace: true });

  const send = (scope: Scope) => {
    command.mutate(
      async (gateway, familyId) => {
        if (!event) return gateway.createEvent({ familyId, ...newEventOf(form, zone) });
        const { eventId, occurrenceDate } = event;
        const update = (expectedVersion: number) => gateway.updateEvent({ familyId, eventId, ...(occurrenceDate ? { occurrenceDate } : {}), scope, changes: changesOf(initial, form, zone), expectedVersion });
        try {
          return await update(event.version ?? 1);
        } catch (error) {
          if (!(error instanceof EventRefusedError) || error.reason !== 'changed') throw error;
          // Only what this person changed is sent, so over what somebody else saved it still is what they asked for.
          return update((await read()).version ?? 1);
        }
      },
      {
        onSuccess: () => leave(form.startDate),
        onError: (error) => {
          close();
          const reason = error instanceof EventRefusedError ? error.reason : null;
          if (reason === 'gone') {
            snackbar({ text: t.calendar.gone });
            leave();
          } else if (reason === 'noDates') setFailure(t.planner.endAfterDate(fullDate(form.startDate)));
          else setFailure(reason === 'tooLong' ? t.eventForm.tooLong : reason === 'tooManyChanges' ? t.eventForm.tooManyChanges : t.common.network);
        },
      },
    );
  };
  const save = () => {
    setFailure(null);
    setOffline(!online);
    setTried((n) => n + 1);
    if (problems.length > 0 || !online || command.isPending) return;
    if (!event) return send('all');
    if (Object.keys(changesOf(initial, form, zone)).length === 0) return leave();
    if (event.recurrence) return setAsking('scope');
    return send('all');
  };

  const dialog = (): ReactNode => {
    if (asking === 'leave') {
      return (
        <Dialog
          open
          title={t.planner.leaveTitle}
          body={t.eventForm.leaveBody}
          onClose={close}
          actions={
            <>
              <Button variant="text" onClick={close}>
                {t.planner.keepEditing}
              </Button>
              <Button variant="danger" onClick={() => leave()}>
                {t.planner.leave}
              </Button>
            </>
          }
        />
      );
    }
    if (asking !== 'scope' || !event?.recurrence) return null;
    const busy = command.isPending;
    const only = initial.startDate === today ? t.planner.onlyThisToday : t.eventForm.onlyThisDate(dayMonth(initial.startDate, today));
    // A new repetition is never for only one of them.
    const scopes: ReadonlyArray<readonly [Scope, string]> = [
      ...(event.occurrenceDate && !changesRepetition(initial, form) ? [['this', only] as const] : []),
      ...(event.occurrenceDate ? [['thisAndFollowing', t.calendar.thisAndNext] as const] : []),
      ['all', t.foods.all],
    ];
    return (
      <Dialog
        open
        className="cal-stacked"
        dismissible={!busy}
        title={t.eventForm.scopeTitle}
        body={t.eventForm.scopeBody(initial.title, recurrenceText(event.recurrence, initial.startDate))}
        onClose={close}
        actions={
          <>
            {scopes.map(([scope, label]) => (
              <Button key={scope} variant="secondary" disabled={busy} onClick={() => send(scope)}>
                {label}
              </Button>
            ))}
            <Button variant="text" disabled={busy} onClick={close}>
              {t.common.cancel}
            </Button>
          </>
        }
      />
    );
  };

  const fields = { context, today, form, editing: event !== undefined, errors, onChange: (changes: Partial<EventForm>) => setForm((now) => ({ ...now, ...changes })) };
  const creator = nameOf(context, event?.createdBy ?? null);
  return (
    <FormShell
      title={event ? t.eventForm.edit : t.calendar.newEvent}
      onBack={() => (dirty ? setAsking('leave') : leave())}
      onSubmit={save}
      dock={
        <ActionDock>
          <Button size="lg" type="submit" form={FORM_ID} busy={command.isPending}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="cal-form" ref={root}>
        {offline && !online ? (
          <Banner tone="danger" role="alert" icon={OFFLINE}>
            {t.planner.offlineForm}
          </Banner>
        ) : null}
        {failure ? (
          <Banner tone="danger" role="alert">
            {failure}
          </Banner>
        ) : null}
        <Overlap context={context} form={form} eventId={event?.eventId} today={today} />
        <Title {...fields} />
        <When {...fields} />
        <Who {...fields} />
        <Reminders {...fields} />
        <Details {...fields} />
        {creator ? <p className="cal-note">{t.calendar.createdBy(creator)}</p> : null}
      </div>
      {dialog()}
    </FormShell>
  );
}

/** `/calendar/new?date=`, `/calendar/:eventId/edit?on=`. */
export function EventFormPage() {
  const { now, today } = useClock();
  const navigate = useNavigate();
  const { eventId } = useParams();
  const [params] = useSearchParams();
  const context = useFamilyContext();
  const { event, read } = useEventToEdit(context.data, eventId, params.get('on'));
  const asked = params.get('date');
  const day = isDate(asked) && inReach(asked, today) ? asked : today;
  const backTo = (date: string = day) => calendarAt(params, date, today);
  const goBack = () => void navigate(backTo(), { replace: true });

  const ready = context.data && (!eventId || event.data);
  // A dependent only reads (RF-TAR-CALENDARIO-007), and an event of a connected agenda changes there.
  if (context.data && (!context.data.isAdult || event.data?.canEdit === false)) return <Navigate to={backTo()} replace />;
  if (context.data && ready) {
    return (
      <FormScreen
        key={`${eventId} ${params.get('on')}`}
        context={context.data}
        today={today}
        initial={event.data ? formOf(event.data, now) : emptyForm(day, now)}
        {...(event.data ? { event: event.data } : {})}
        read={read}
        backTo={backTo}
      />
    );
  }
  const gone = event.error instanceof EventRefusedError && event.error.reason === 'gone';
  const body = gone ? (
    <EmptyState role="alert" title={t.calendar.gone} actions={<Button onClick={goBack}>{t.common.back}</Button>} />
  ) : isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(event)) ? (
    <EmptyState role="status" title={t.data.offlineAction} />
  ) : context.isLoadingError || event.isLoadingError || (context.isSuccess && !context.isFetching && !context.data) ? (
    <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void (context.data ? event.refetch() : context.refetch())}>{t.common.retry}</Button>} />
  ) : (
    <SkeletonList label={t.common.loading} chip={false} />
  );
  return (
    <FormShell title={eventId ? t.eventForm.edit : t.calendar.newEvent} onBack={goBack}>
      {body}
    </FormShell>
  );
}
