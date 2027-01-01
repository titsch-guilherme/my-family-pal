// Deleting an event (prototype Calendario, states excluir and excluirUnico; RF-TAR-CALENDARIO-003): one that repeats asks
// which ones (RN-TAR-CALENDARIO-007).

import { Button, Dialog, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { daysOf, type FamilyContext } from '../../../domain/calendar.ts';
import { EventRefusedError } from '../../../domain/calendar-gateway.ts';
import type { EventDetail, Scope } from '../../../domain/event.ts';
import { dayMonth, recurrenceText } from './format.ts';
import { t } from './texts.ts';
import { useEventCommand } from './use-calendar.ts';

interface DeleteProps {
  readonly context: FamilyContext;
  readonly event: EventDetail;
  readonly today: string;
  readonly onClose: () => void;
}

export function DeleteEvent({ context, event, today, onClose }: DeleteProps) {
  const command = useEventCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const { eventId, occurrenceDate, recurrence } = event;
  const title = event.title ?? '';
  const [day] = daysOf(event.when);
  const busy = command.isPending;

  const remove = (scope: Scope) => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate((gateway, familyId) => gateway.deleteEvent({ familyId, eventId, ...(occurrenceDate ? { occurrenceDate } : {}), scope }), {
      onSuccess: () => {
        onClose();
        snackbar({ text: t.calendar.deletedToast(title) });
      },
      onError: (error) => {
        const reason = error instanceof EventRefusedError ? error.reason : null;
        if (reason === 'gone') onClose();
        snackbar({ text: reason === 'gone' ? t.calendar.gone : reason === 'tooManyChanges' ? t.eventForm.tooManyChanges : t.common.network });
      },
    });
  };
  const cancel = (
    <Button variant="text" disabled={busy} onClick={onClose}>
      {t.common.cancel}
    </Button>
  );

  if (!recurrence) {
    return (
      <Dialog
        open
        dismissible={!busy}
        title={t.planner.deleteItemTitle(title)}
        body={t.calendar.deleteBody}
        onClose={onClose}
        actions={
          <>
            {cancel}
            <Button variant="danger" busy={busy} onClick={() => remove('all')}>
              {t.common.delete}
            </Button>
          </>
        }
      />
    );
  }
  return (
    <Dialog
      open
      className="cal-stacked"
      dismissible={!busy}
      title={t.planner.deleteItemTitle(title)}
      body={t.calendar.deleteRepeats(recurrenceText(recurrence, day))}
      onClose={onClose}
      actions={
        <>
          {occurrenceDate ? (
            <>
              <Button variant="secondary" disabled={busy} onClick={() => remove('this')}>
                {day === today ? t.planner.onlyThisToday : t.eventForm.onlyThisDate(dayMonth(day, today))}
              </Button>
              <Button variant="secondary" disabled={busy} onClick={() => remove('thisAndFollowing')}>
                {t.calendar.thisAndNext}
              </Button>
            </>
          ) : null}
          <Button variant="danger" disabled={busy} onClick={() => remove('all')}>
            {t.foods.all}
          </Button>
          {cancel}
        </>
      }
    />
  );
}
