// One connected calendar and the form of a link (prototype AgendasConectadas, states agenda, agendaLink, tirarLink and
// link*; RF-TAR-AGENDA-002, -003, -005 and -006).

import { ActionDock, Banner, BannerIcon, Button, Checkbox, Dialog, Field, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { agendaToChange, isLink, LINK_MAX, type Account, type Agenda, type AgendaChoices, type Connections } from '../../../domain/agendas.ts';
import { AgendaRefusedError } from '../../../domain/agendas-gateway.ts';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { AGENDAS_PATH, AgendasGate, Block, Choices, Option, Rows, agendaPath, linkPath } from './AgendaParts.tsx';
import { FORM_ID, FormShell } from './FormShell.tsx';
import { ICON } from './icons.tsx';
import { t } from './texts.ts';
import { refusalText, useAgendaCommand } from './use-agendas.ts';

const choicesOf = ({ name, ownerMemberId, detail }: AgendaChoices): AgendaChoices => ({ name, ownerMemberId, detail });
const trimmed = (choices: AgendaChoices): AgendaChoices => ({ ...choices, name: choices.name.trim() });

/** Takes whoever tried to save to the first field that is wrong. */
function useFirstError(tried: number) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tried > 0) root.current?.querySelector('.mfp-field__error')?.parentElement?.querySelector<HTMLElement>('input')?.focus();
  }, [tried]);
  return root;
}

const Failure = ({ text }: { readonly text: string | null }) =>
  text ? (
    <Banner tone="danger" role="alert">
      {text}
    </Banner>
  ) : null;

const Save = ({ label, busy }: { readonly label: string; readonly busy: boolean }) => (
  <ActionDock>
    <Button size="lg" type="submit" form={FORM_ID} busy={busy}>
      {label}
    </Button>
  </ActionDock>
);

function RemoveDialog({ context, agenda, onClose, onRemoved }: { readonly context: FamilyContext; readonly agenda: Agenda; readonly onClose: () => void; readonly onRemoved: () => void }) {
  const command = useAgendaCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const busy = command.isPending;
  const remove = () => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate((gateway, familyId) => gateway.removeLink({ familyId, calendarId: agenda.calendarId }), {
      onSuccess: () => {
        snackbar({ text: t.agendas.removedToast });
        onRemoved();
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
      title={t.agendas.removeTitle(agenda.name)}
      body={t.agendas.removeBody}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" busy={busy} onClick={remove}>
            {t.agendas.remove}
          </Button>
        </>
      }
    />
  );
}

interface EditProps {
  readonly context: FamilyContext;
  readonly connections: Connections;
  readonly agenda: Agenda;
  /** `null` for a link. */
  readonly account: Account | null;
  readonly onBack: () => void;
}

function EditAgenda({ context, connections: { enabledCount, enabledLimit }, agenda, account, onBack }: EditProps) {
  const command = useAgendaCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const [enabled, setEnabled] = useState(agenda.enabled);
  const [choices, setChoices] = useState(() => choicesOf(agenda));
  const [tried, setTried] = useState(0);
  const [removing, setRemoving] = useState(false);
  const root = useFirstError(tried);
  const { calendarId } = agenda;
  const full = !agenda.enabled && enabledCount >= enabledLimit;
  const failure = command.isError ? refusalText(command.error) : null;

  const save = () => {
    setTried((n) => n + 1);
    if (!choices.name.trim() || command.isPending) return;
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate((gateway, familyId) => gateway.updateAgenda({ familyId, calendarId, enabled, ...trimmed(choices) }), { onSuccess: onBack });
  };
  return (
    <FormShell title={agenda.name} onBack={onBack} onSubmit={save} dock={<Save label={t.common.save} busy={command.isPending} />}>
      <div className="cal-form" ref={root}>
        <Failure text={failure} />
        {full ? <Banner tone="info">{t.agendas.limit}</Banner> : null}
        <Checkbox card label={t.agendas.showInFamily} checked={enabled} disabled={full && !enabled} onChange={(e) => setEnabled(e.target.checked)} />
        <Choices context={context} value={choices} nameError={tried > 0 && !choices.name.trim()} onChange={(changes) => setChoices({ ...choices, ...changes })} />
        {account ? null : (
          <>
            <Rows>
              <Option to={linkPath({ calendar: calendarId })} icon={ICON.link} title={t.agendas.changeLink} meta={t.agendas.changeLinkHint} />
            </Rows>
            <Button variant="text" onClick={() => setRemoving(true)}>
              {t.agendas.remove}
            </Button>
          </>
        )}
      </div>
      {removing ? <RemoveDialog context={context} agenda={agenda} onClose={() => setRemoving(false)} onRemoved={onBack} /> : null}
    </FormShell>
  );
}

/** `/calendar/connected/:calendarId`: only for who connected it (RN-TAR-AGENDA-008). */
export function AgendaPage() {
  const navigate = useNavigate();
  const { calendarId = '' } = useParams();
  const onBack = () => void navigate(AGENDAS_PATH, { replace: true });
  return (
    <AgendasGate title={t.agendas.title} onBack={onBack}>
      {(context, connections) => {
        const found = agendaToChange(connections, calendarId);
        return found ? <EditAgenda key={calendarId} context={context} connections={connections} {...found} onBack={onBack} /> : <Navigate to={AGENDAS_PATH} replace />;
      }}
    </AgendasGate>
  );
}

type Source = 'icloud' | 'outlook' | null;
const TITLE: Readonly<Record<'icloud' | 'outlook', () => string>> = { icloud: () => t.agendas.fromIcloud, outlook: () => t.agendas.fromOutlook };
const STEPS: Readonly<Record<'icloud' | 'outlook', () => ReadonlyArray<string>>> = { icloud: () => t.agendas.icloudSteps, outlook: () => t.agendas.outlookSteps };
const linkTitle = (source: Source) => (source ? TITLE[source]() : t.agendas.byLink);

/** The answers about the address go to its field; the others, above the form. */
const ABOUT_LINK = ['notACalendar', 'linkNotAllowed', 'linkTooLarge', 'linkUnreachable'];

function LinkForm({ context, agenda, source, onBack, onSaved }: { readonly context: FamilyContext; readonly agenda: Agenda | null; readonly source: Source; readonly onBack: () => void; readonly onSaved: () => void }) {
  const command = useAgendaCommand(context, { reads: true });
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const [url, setUrl] = useState('');
  const [choices, setChoices] = useState<AgendaChoices>(() => (agenda ? choicesOf(agenda) : { name: '', ownerMemberId: null, detail: 'full' }));
  const [tried, setTried] = useState(0);
  const root = useFirstError(tried);
  const { error } = command;
  const aboutLink = error instanceof AgendaRefusedError && ABOUT_LINK.includes(error.reason);
  const link = url.trim();
  const linkError = tried > 0 && !isLink(link) ? t.agendas.linkNotAccepted : aboutLink ? refusalText(error) : undefined;

  const save = () => {
    setTried((n) => n + 1);
    if (!isLink(link) || !choices.name.trim() || command.isPending) return;
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate((gateway, familyId) => gateway.subscribeLink({ familyId, url: link, ...trimmed(choices), ...(agenda ? { calendarId: agenda.calendarId } : {}) }), { onSuccess: onSaved, onError: () => setTried((n) => n + 1) });
  };
  return (
    <FormShell title={linkTitle(source)} onBack={onBack} onSubmit={save} dock={<Save label={t.agendas.save} busy={command.isPending} />}>
      <div className="cal-form" ref={root}>
        {source ? (
          <Block title={t.agendas.howToGetLink}>
            <ol className="cal-steps">
              {STEPS[source]().map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Block>
        ) : null}
        <Failure text={error && !aboutLink ? refusalText(error) : null} />
        <Field
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          label={t.agendas.link}
          maxLength={LINK_MAX}
          value={url}
          help={t.agendas.linkHint}
          error={linkError}
          onChange={(e) => {
            setUrl(e.target.value);
            // The answer was about the address before.
            if (aboutLink) command.reset();
          }}
        />
        <Choices context={context} value={choices} nameError={tried > 0 && !choices.name.trim()} onChange={(changes) => setChoices({ ...choices, ...changes })} />
        <Banner tone="info" icon={<BannerIcon path={ICON.lock} circle={false} />}>
          {t.agendas.linkPrivacy}
        </Banner>
      </div>
    </FormShell>
  );
}

/** `/calendar/connected/link`; `?from=` with the steps of a provider, `?calendar=` to change the link of one. */
export function AgendaLinkPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const from = params.get('from');
  const source: Source = from === 'icloud' || from === 'outlook' ? from : null;
  const calendarId = params.get('calendar');
  const toList = () => void navigate(AGENDAS_PATH, { replace: true });
  const onBack = () => (calendarId ? void navigate(agendaPath(calendarId), { replace: true }) : toList());
  return (
    <AgendasGate title={linkTitle(source)} onBack={onBack}>
      {(context, connections) => {
        const found = calendarId ? agendaToChange(connections, calendarId) : null;
        // The calendar is not there anymore, or its link is not this person's to change.
        if (calendarId && (!found || found.account)) return <Navigate to={AGENDAS_PATH} replace />;
        return <LinkForm key={calendarId} context={context} agenda={found?.agenda ?? null} source={source} onBack={onBack} onSaved={toList} />;
      }}
    </AgendasGate>
  );
}
