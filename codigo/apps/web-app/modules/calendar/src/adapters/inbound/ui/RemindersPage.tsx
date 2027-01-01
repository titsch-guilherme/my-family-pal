// What to be reminded of (prototype Lembretes, states web, preferencias, semTarefas and esconder; RF-TAR-LEMBRETE-005).
// Each choice is saved when it changes. In the browser there is no notification to turn on (RN-TAR-LEMBRETE-002).

import { Banner, BannerIcon, Button, Checkbox, EmptyState, SkeletonList, isWaitingForNetwork, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import type { ReminderChoices } from '../../../domain/reminders.ts';
import { Block } from './AgendaParts.tsx';
import { FormShell } from './FormShell.tsx';
import { ICON } from './icons.tsx';
import { t } from './texts.ts';
import { keys, useFamilyContext } from './use-calendar.ts';

export const REMINDERS_PATH = '/calendar/reminders';

/** The box changes at once; if the service refuses, only that one goes back. */
function useChoose(familyId: string) {
  const { gateway } = useCalendarDependencies();
  const client = useQueryClient();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const queryKey = keys.reminders(familyId);
  const show = (changes: Partial<ReminderChoices>) => client.setQueryData<ReminderChoices>(queryKey, (before) => before && { ...before, ...changes });
  const { mutate } = useMutation({
    mutationFn: (changes: Partial<ReminderChoices>) => gateway.updateReminders({ familyId, ...changes }),
    mutationKey: queryKey,
    // One at a time, in the order of the taps: the last one is what stays.
    scope: { id: queryKey.join('/') },
    onMutate: async (changes) => {
      // A reading that was on its way still has the choice from before.
      await client.cancelQueries({ queryKey });
      show(changes);
    },
    onError: (_error, changes) => {
      show(Object.fromEntries(Object.entries(changes).map(([choice, value]) => [choice, !value])));
      snackbar({ text: t.common.network });
    },
    // What was saved is what stays, once no other tap is waiting.
    onSettled: () => (client.isMutating({ mutationKey: queryKey }) === 1 ? client.invalidateQueries({ queryKey }) : undefined),
  });
  return (changes: Partial<ReminderChoices>) => (online ? mutate(changes) : snackbar({ text: t.data.offlineAction }));
}

function Choices({ familyId, value }: { readonly familyId: string; readonly value: ReminderChoices }) {
  const choose = useChoose(familyId);
  const box = (choice: keyof ReminderChoices, label: string, hint: string) => (
    <Checkbox label={label} description={hint} checked={value[choice]} onChange={(e) => choose({ [choice]: e.target.checked })} />
  );
  return (
    <>
      <Block title={t.reminders.what}>
        {box('chores', t.reminders.chores, t.reminders.choresHint)}
        {box('events', t.reminders.events, t.reminders.eventsHint)}
      </Block>
      <Block title={t.reminders.privacy}>{box('hideDetails', t.reminders.hideDetails, t.reminders.hideDetailsHint)}</Block>
      <p className="cal-note">{t.reminders.note}</p>
    </>
  );
}

/** `/calendar/reminders`; `?from=tasks` when it was opened from the board. */
export function RemindersPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { gateway } = useCalendarDependencies();
  const context = useFamilyContext();
  const familyId = context.data?.familyId ?? '';
  const choices = useQuery({
    queryKey: keys.reminders(familyId),
    queryFn: ({ signal }) => gateway.getReminders({ familyId }, { signal }),
    enabled: familyId !== '',
    // They may have changed on the phone (C02).
    staleTime: 0,
  });
  const failed = context.isLoadingError || choices.isLoadingError || (context.isSuccess && !context.isFetching && !context.data);
  return (
    <FormShell title={t.reminders.title} onBack={() => void navigate(params.get('from') === 'tasks' ? '/tasks' : '/calendar?more=1')}>
      <Banner tone="info" icon={<BannerIcon path={ICON.phone} circle={false} />}>
        {t.reminders.webNote}
      </Banner>
      {context.data && choices.data ? (
        <Choices familyId={familyId} value={choices.data} />
      ) : isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(choices)) ? (
        <EmptyState role="status" title={t.data.offlineAction} />
      ) : failed ? (
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void (context.data ? choices.refetch() : context.refetch())}>{t.common.retry}</Button>} />
      ) : (
        <SkeletonList label={t.calendar.loading} chip={false} />
      )}
    </FormShell>
  );
}
