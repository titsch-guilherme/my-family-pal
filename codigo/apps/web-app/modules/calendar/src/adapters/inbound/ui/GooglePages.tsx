// Connecting a Google account, only to read (prototype AgendasConectadas, states google, googleCancelado,
// googleSemPermissao, escolher and limite; RF-TAR-AGENDA-001 and -005).

import { ActionDock, Banner, Button, Checkbox, ListItem, ListItemIcon, SkeletonList, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import type { Account, Agenda, Connections } from '../../../domain/agendas.ts';
import { AgendaRefusedError } from '../../../domain/agendas-gateway.ts';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { AGENDAS_PATH, AgendasGate, Block, GOOGLE_PATH, Rows } from './AgendaParts.tsx';
import { FormShell } from './FormShell.tsx';
import { Glyph, ICON, WARNING } from './icons.tsx';
import { t } from './texts.ts';
import { refusalText, useAgendaCommand } from './use-agendas.ts';
import { keys } from './use-calendar.ts';

const accountPath = (connectionId: string) => `${AGENDAS_PATH}/accounts/${encodeURIComponent(connectionId)}`;

const Fact = ({ icon, title, meta }: { readonly icon: string; readonly title: string; readonly meta: string }) => (
  <ListItem
    leading={
      <ListItemIcon>
        <Glyph d={icon} />
      </ListItemIcon>
    }
    title={title}
    meta={meta}
  />
);

function Google({ context, onBack }: { readonly context: FamilyContext; readonly onBack: () => void }) {
  const { leaveTo, device } = useCalendarDependencies();
  const command = useAgendaCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const [params] = useSearchParams();
  const missing = params.has('missing');
  const connectionId = params.get('connection');
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    // Back from Google with the button of the browser, the page can be the one that was kept in memory, still leaving.
    const back = ({ persisted }: PageTransitionEvent) => {
      if (persisted) setLeaving(false);
    };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  const start = () => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate(
      async (gateway, familyId) => {
        const url = await gateway.startConnection({ familyId, ...(connectionId ? { connectionId } : {}) });
        device.setReconnecting(connectionId);
        setLeaving(true);
        leaveTo(url);
      },
      { onError: (error) => snackbar({ text: refusalText(error) }) },
    );
  };
  return (
    <FormShell
      title={t.agendas.connectGoogle}
      onBack={onBack}
      dock={
        <ActionDock>
          <Button size="lg" busy={command.isPending || leaving} onClick={start}>
            {missing ? t.common.retry : t.agendas.continueGoogle}
          </Button>
        </ActionDock>
      }
    >
      <div className="cal-form">
        {missing ? (
          <Banner tone="warning" icon={WARNING} title={t.agendas.missingTitle}>
            {t.agendas.missingBody}
          </Banner>
        ) : null}
        <Block title={t.agendas.whatWeAsk}>
          <Rows>
            <Fact icon={ICON.calendar} title={t.agendas.askSee} meta={t.agendas.askSeeHint} />
            <Fact icon={ICON.lock} title={t.agendas.askNothing} meta={t.agendas.askNothingHint} />
            <Fact icon={ICON.check} title={t.agendas.askChoose} meta={t.agendas.askChooseHint} />
          </Rows>
        </Block>
        <p className="cal-note">{t.agendas.otherAccount}</p>
      </div>
    </FormShell>
  );
}

/** `/calendar/connected/google`; `?connection=` to connect again, `?missing=1` when a permission was not given. */
export function GooglePage() {
  const navigate = useNavigate();
  const onBack = () => void navigate(AGENDAS_PATH, { replace: true });
  return (
    <AgendasGate title={t.agendas.connectGoogle} onBack={onBack}>
      {(context) => <Google context={context} onBack={onBack} />}
    </AgendasGate>
  );
}

function Finishing({ context }: { readonly context: FamilyContext }) {
  const { device } = useCalendarDependencies();
  const command = useAgendaCommand(context, { reads: true });
  const client = useQueryClient();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [params] = useSearchParams();
  const asked = useRef(false);
  useEffect(() => {
    // Google's code works only once.
    if (asked.current) return;
    asked.current = true;
    // Always over this address, so that the code does not stay in the history.
    const go = (to: string, text?: string) => {
      if (text) snackbar({ text });
      void navigate(to, { replace: true });
    };
    const [state, code] = [params.get('state'), params.get('code')];
    if (!state || !code) return go(AGENDAS_PATH, params.get('error') === 'access_denied' ? t.agendas.cancelledToast : t.common.network);
    command
      .mutateAsync(async (gateway, familyId) => {
        const { connectionId, calendars } = await gateway.finishConnection({ familyId, state, code });
        // The next screen finds the account already there.
        await client.refetchQueries({ queryKey: keys.agendas(familyId) });
        // Connected again: the choices are the ones of before (RF-TAR-AGENDA-005 C02).
        go(calendars.some((c) => c.enabled) ? AGENDAS_PATH : accountPath(connectionId));
      })
      .catch((error: unknown) => {
        if (error instanceof AgendaRefusedError && error.reason === 'permissionMissing') {
          // Google does not say which account was being connected again: trying again is still for that one.
          const connection = device.reconnecting();
          go(`${GOOGLE_PATH}?${new URLSearchParams({ missing: '1', ...(connection ? { connection } : {}) })}`);
        } else go(AGENDAS_PATH, refusalText(error));
      });
  }, []);
  return (
    <FormShell title={t.agendas.connectGoogle} onBack={() => void navigate(AGENDAS_PATH, { replace: true })}>
      <SkeletonList label={t.agendas.connecting} chip={false} />
    </FormShell>
  );
}

/** `/calendar/callback`: back from Google with a code, or with why there is none. */
export function GoogleCallbackPage() {
  const navigate = useNavigate();
  return (
    <AgendasGate title={t.agendas.connectGoogle} onBack={() => void navigate(AGENDAS_PATH, { replace: true })}>
      {(context) => <Finishing context={context} />}
    </AgendasGate>
  );
}

interface ChooseProps {
  readonly context: FamilyContext;
  readonly connections: Connections;
  readonly account: Account;
  readonly onDone: () => void;
}

function ChooseAgendas({ context, connections: { enabledCount, enabledLimit }, account, onDone }: ChooseProps) {
  const command = useAgendaCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const [on, setOn] = useState<Readonly<Record<string, boolean>>>({});
  const isOn = ({ calendarId, enabled }: Agenda) => on[calendarId] ?? enabled;
  const { accountLabel, calendars } = account;
  const changed = calendars.filter((c) => isOn(c) !== c.enabled);
  const total = enabledCount + changed.reduce((sum, c) => sum + (isOn(c) ? 1 : -1), 0);
  const full = total >= enabledLimit;

  const done = () => {
    if (changed.length === 0) return onDone();
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate(
      async (gateway, familyId) => {
        // One at a time: they are the same document. The ones turned off go first, to make room for the others.
        for (const { calendarId, name, ownerMemberId, detail, enabled } of [...changed].sort((a, b) => Number(b.enabled) - Number(a.enabled))) {
          await gateway.updateAgenda({ familyId, calendarId, name, ownerMemberId, detail, enabled: !enabled });
        }
      },
      { onSuccess: onDone, onError: (error) => snackbar({ text: refusalText(error) }) },
    );
  };
  return (
    <FormShell
      title={t.agendas.choose}
      onBack={onDone}
      dock={
        <ActionDock>
          <Button size="lg" busy={command.isPending} onClick={done}>
            {t.common.done}
          </Button>
        </ActionDock>
      }
    >
      <div className="cal-form">
        {full ? <Banner tone="info">{t.agendas.limit}</Banner> : <p className="cal-note">{t.agendas.chooseIntro(accountLabel ?? t.agendas.google)}</p>}
        <div className="cal-form">
          {calendars.map((agenda) => (
            <Checkbox key={agenda.calendarId} card label={agenda.name} checked={isOn(agenda)} disabled={command.isPending || (full && !isOn(agenda))} onChange={(e) => setOn({ ...on, [agenda.calendarId]: e.target.checked })} />
          ))}
        </div>
      </div>
    </FormShell>
  );
}

/** `/calendar/connected/accounts/:connectionId`: which calendars of the account the family sees. */
export function ChooseAgendasPage() {
  const navigate = useNavigate();
  const { connectionId } = useParams();
  const onDone = () => void navigate(AGENDAS_PATH, { replace: true });
  return (
    <AgendasGate title={t.agendas.choose} onBack={onDone}>
      {(context, connections) => {
        const account = connections.accounts.find((a) => a.connectionId === connectionId && a.canChange);
        return account ? <ChooseAgendas key={connectionId} context={context} connections={connections} account={account} onDone={onDone} /> : <Navigate to={AGENDAS_PATH} replace />;
      }}
    </AgendasGate>
  );
}
