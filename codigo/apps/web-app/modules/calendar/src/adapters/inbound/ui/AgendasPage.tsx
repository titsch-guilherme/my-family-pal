// Connected calendars (prototype AgendasConectadas; RF-TAR-AGENDA-002 to -006): the accounts and the links, what went
// wrong and where to connect another one.

import { ActionDock, Badge, Banner, Button, Dialog, EmptyState, ListItemContent, ListItemIcon, Sheet, listItemClass, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import { oldestSync, type Account, type Agenda, type AgendaLink, type Connections } from '../../../domain/agendas.ts';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { AgendasGate, Block, GOOGLE_PATH, Option, Rows, agendaPath, linkPath } from './AgendaParts.tsx';
import { FormShell } from './FormShell.tsx';
import { listText, momentText } from './format.ts';
import { Glyph, ICON, WARNING } from './icons.tsx';
import { t } from './texts.ts';
import { refusalText, useAgendaCommand } from './use-agendas.ts';
import { nameOf, ownerText } from './view.ts';

interface RowProps {
  readonly context: FamilyContext;
  readonly agenda: Agenda;
  readonly icon: string;
  readonly now: Date;
  /** Who did not connect it only sees that it is there (RF-TAR-AGENDA-003 C04). */
  readonly canChange: boolean;
  /** A link says its own time; the calendars of an account, once above them. */
  readonly withTime?: boolean;
}

function AgendaRow({ context, agenda, icon, now, canChange, withTime = false }: RowProps) {
  const { calendarId, name, enabled, detail, ownerMemberId, lastSyncedAt, problem } = agenda;
  const meta = enabled
    ? [ownerText(context, ownerMemberId), detail === 'full' ? t.agendas.everything : t.agendas.onlyBusy, withTime && lastSyncedAt && !problem && t.agendas.updatedAt(momentText(lastSyncedAt, now))].filter(Boolean).join(' · ')
    : t.agendas.hidden;
  const leading = (
    <ListItemIcon>
      <Glyph d={icon} />
    </ListItemIcon>
  );
  if (!canChange) {
    return (
      <div className={listItemClass()}>
        <ListItemContent leading={leading} title={name} meta={meta} />
      </div>
    );
  }
  // One that stopped is not said to be on: the banner above says what to do.
  const badge = problem === 'notUpdating' ? undefined : enabled ? <Badge tone="success">{t.agendas.on}</Badge> : <Badge tone="info">{t.agendas.off}</Badge>;
  return (
    <Link to={agendaPath(calendarId)} className={listItemClass()}>
      <ListItemContent leading={leading} title={name} meta={meta} trailing={badge} chevron />
    </Link>
  );
}

interface ListProps {
  readonly context: FamilyContext;
  readonly now: Date;
}

function MyAccount({ context, now, account, onDisconnect }: ListProps & { readonly account: Account; readonly onDisconnect: () => void }) {
  const { accountLabel, calendars, connectionId, lastSyncedAt, problem } = account;
  const stopped = calendars.find((c) => c.problem === 'notUpdating');
  return (
    <Block title={t.agendas.google} note={[accountLabel, lastSyncedAt && !problem && t.agendas.updatedAt(momentText(lastSyncedAt, now))].filter(Boolean).join(' · ')}>
      {problem === 'reauthRequired' ? (
        <Banner
          tone="warning"
          icon={WARNING}
          title={t.agendas.needsReconnect}
          actions={
            <Link to={`${GOOGLE_PATH}?${new URLSearchParams({ connection: connectionId })}`} className="mfp-button mfp-button--secondary mfp-button--sm">
              {t.agendas.reconnect}
            </Link>
          }
        >
          {lastSyncedAt ? t.agendas.accessRemoved(momentText(lastSyncedAt, now)) : null}
        </Banner>
      ) : stopped?.lastSyncedAt ? (
        <Banner tone="warning" icon={WARNING}>{t.calendar.stale(stopped.name, momentText(stopped.lastSyncedAt, now))}</Banner>
      ) : null}
      <Rows>
        {calendars.map((agenda) => (
          <AgendaRow key={agenda.calendarId} context={context} agenda={agenda} icon={ICON.calendar} now={now} canChange />
        ))}
      </Rows>
      <Button variant="text" onClick={onDisconnect}>
        {t.agendas.disconnect}
      </Button>
    </Block>
  );
}

const MyLinks = ({ context, now, links }: ListProps & { readonly links: ReadonlyArray<AgendaLink> }) => (
  <Block title={t.agendas.links} note={t.agendas.connectedByYou}>
    {links
      .filter((link) => link.problem)
      .map(({ calendarId, name, lastSyncedAt }) => (
        <Banner
          key={calendarId}
          tone="warning"
          icon={WARNING}
          title={t.agendas.notUpdatingTitle(name)}
          actions={
            <Link to={linkPath({ calendar: calendarId })} className="mfp-button mfp-button--secondary mfp-button--sm">
              {t.agendas.changeLink}
            </Link>
          }
        >
          {lastSyncedAt ? t.agendas.notUpdatingBody(momentText(lastSyncedAt, now)) : null}
        </Banner>
      ))}
    <Rows>
      {links.map((link) => (
        <AgendaRow key={link.calendarId} context={context} agenda={link} icon={ICON.link} now={now} canChange withTime />
      ))}
    </Rows>
  </Block>
);

/** What another adult connected: which calendars there are and whose, without changing them. */
function OfOthers({ context, now, accounts, links }: ListProps & Pick<Connections, 'accounts' | 'links'>) {
  if (accounts.length + links.length === 0) return null;
  const people = [...new Set(links.map((l) => l.connectedBy))];
  const rows = (agendas: ReadonlyArray<Agenda>, icon: string) => <Rows>{agendas.map((agenda) => <AgendaRow key={agenda.calendarId} context={context} agenda={agenda} icon={icon} now={now} canChange={false} />)}</Rows>;
  return (
    <>
      <p className="cal-note">{t.agendas.onlyOwner}</p>
      {accounts.map(({ connectionId, connectedBy, lastSyncedAt, calendars }) => (
        <Block key={connectionId} title={t.agendas.googleOf(nameOf(context, connectedBy))} note={lastSyncedAt ? t.agendas.updatedAtSentence(momentText(lastSyncedAt, now)) : undefined}>
          {rows(calendars, ICON.calendar)}
        </Block>
      ))}
      {people.map((memberId) => {
        const theirs = links.filter((l) => l.connectedBy === memberId);
        const last = oldestSync(theirs);
        return (
          <Block key={memberId} title={t.agendas.linkOf(nameOf(context, memberId))} note={last ? t.agendas.linkUpdatedAt(momentText(last, now)) : undefined}>
            {rows(theirs, ICON.link)}
          </Block>
        );
      })}
    </>
  );
}

const SourceSheet = ({ onClose }: { readonly onClose: () => void }) => (
  <Sheet open unsaved={false} title={t.agendas.sourceTitle} closeLabel={t.common.close} onClose={onClose}>
    <Rows>
      <Option to={GOOGLE_PATH} icon={ICON.calendar} title={t.agendas.google} meta={t.agendas.googleHint} />
      <Option to={linkPath({ from: 'icloud' })} icon={ICON.link} title={t.agendas.icloud} meta={t.agendas.publicLink} />
      <Option to={linkPath({ from: 'outlook' })} icon={ICON.link} title={t.agendas.outlook} meta={t.agendas.publicLink} />
      <Option to={linkPath()} icon={ICON.link} title={t.agendas.otherLink} meta={t.agendas.otherLinkHint} />
    </Rows>
  </Sheet>
);

function DisconnectDialog({ context, account, onClose }: { readonly context: FamilyContext; readonly account: Account; readonly onClose: () => void }) {
  const command = useAgendaCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const { connectionId, accountLabel, calendars } = account;
  const busy = command.isPending;
  const names = calendars.filter((c) => c.enabled).map((c) => `“${c.name}”`);
  const disconnect = () => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate((gateway, familyId) => gateway.disconnectAccount({ familyId, connectionId }), {
      onSuccess: () => {
        onClose();
        snackbar({ text: t.agendas.disconnectedToast });
      },
      onError: (error) => {
        onClose();
        snackbar({ text: refusalText(error) });
      },
    });
  };
  return (
    <Dialog
      open
      dismissible={!busy}
      title={t.agendas.disconnectTitle(accountLabel ?? t.agendas.google)}
      body={t.agendas.disconnectBody(listText(names.length > 0 ? names : [t.agendas.google]))}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" busy={busy} onClick={disconnect}>
            {t.agendas.disconnectShort}
          </Button>
        </>
      }
    />
  );
}

function Agendas({ context, connections, onBack }: { readonly context: FamilyContext; readonly connections: Connections; readonly onBack: () => void }) {
  const { now: read } = useCalendarDependencies();
  const [params, setParams] = useSearchParams();
  const [leaving, setLeaving] = useState<Account | null>(null);
  const { links } = connections;
  // Of somebody else's account only what is on comes: with nothing on, there is nothing to show.
  const accounts = connections.accounts.filter((a) => a.canChange || a.calendars.length > 0);
  const mine = { accounts: accounts.filter((a) => a.canChange), links: links.filter((l) => l.canChange) };
  const list = { context, now: read() };
  const hasMine = mine.accounts.length + mine.links.length > 0;
  return (
    <FormShell
      title={t.agendas.title}
      onBack={onBack}
      dock={
        <ActionDock>
          <Button size="lg" onClick={() => setParams({ connect: '1' })}>{t.agendas.connect}</Button>
        </ActionDock>
      }
    >
      {accounts.length + links.length === 0 ? (
        <EmptyState illustration={<Glyph d={ICON.link} />} title={t.agendas.emptyTitle} body={t.agendas.emptyBody} />
      ) : (
        <div className="cal-form">
          {hasMine ? <p className="cal-note">{t.agendas.intro}</p> : null}
          {mine.accounts.map((account) => (
            <MyAccount key={account.connectionId} {...list} account={account} onDisconnect={() => setLeaving(account)} />
          ))}
          {mine.links.length > 0 ? <MyLinks {...list} links={mine.links} /> : null}
          <OfOthers {...list} accounts={accounts.filter((a) => !a.canChange)} links={links.filter((l) => !l.canChange)} />
        </div>
      )}
      {params.has('connect') ? <SourceSheet onClose={() => setParams({}, { replace: true })} /> : null}
      {leaving ? <DisconnectDialog context={context} account={leaving} onClose={() => setLeaving(null)} /> : null}
    </FormShell>
  );
}

/** `/calendar/connected`; with `?connect=1`, asking where the calendar comes from. */
export function AgendasPage() {
  const navigate = useNavigate();
  const onBack = () => void navigate('/calendar?more=1');
  return (
    <AgendasGate title={t.agendas.title} onBack={onBack}>
      {(context, connections) => <Agendas context={context} connections={connections} onBack={onBack} />}
    </AgendasGate>
  );
}
