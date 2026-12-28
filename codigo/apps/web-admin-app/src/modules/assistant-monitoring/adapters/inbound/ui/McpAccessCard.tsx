import { Badge, Banner, Button, Card, Field, useSnackbar } from '@mfp/ui';
import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import type { McpAccessAction, McpMemberRecord, OpenUser } from '../../../domain/mcp-access.ts';
import './assistant-usage.css';
import { failureText } from './failure.ts';
import { dateAndTime, moment, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { PasskeyNote } from './PasskeyNote.tsx';
import { mcpMemberPath } from './paths.ts';
import { t } from './texts.ts';
import { useMcpAccessAction, useMcpMember } from './use-mcp-access.ts';

function Situation({ member }: { readonly member: McpMemberRecord | null }) {
  return (
    <div className="admin-usage__alert-title">
      <h2 className="mfp-card__title">{t.opsUser.mcpAccess}</h2>
      {member?.granted ? <Badge tone="success">{t.opsUser.mcpGranted}</Badge> : <Badge>{t.opsUser.mcpNotGranted}</Badge>}
    </div>
  );
}

function Facts({ member }: { readonly member: McpMemberRecord }) {
  const { granted, lastUsedAt, connectedClients, history } = member;
  if (!granted) return null;
  return (
    <dl className="admin-usage__facts">
      <dt>{t.opsUser.mcpGrantedOn}</dt>
      <dd>{dateAndTime(granted.at)}</dd>
      <dt>{t.ops.by}</dt>
      <dd>{granted.by}</dd>
      <dt>{t.ops.reason}</dt>
      <dd>{history.find(({ change }) => change === 'granted')?.reason ?? '—'}</dd>
      <dt>{t.ops.lastUse}</dt>
      <dd>{lastUsedAt ? moment(lastUsedAt) : t.opsUser.mcpNeverUsed}</dd>
      <dt>{t.opsUser.mcpClients}</dt>
      <dd>{connectedClients === 0 ? t.opsUser.mcpNoClients : whole(connectedClients)}</dd>
    </dl>
  );
}

/** Grants or revokes with a reason; only granting asks for the passkey (RN-BKO-MCPMEM-002). */
function Change({ user, member, by, onLeaving }: { readonly user: OpenUser; readonly member: McpMemberRecord; readonly by: string; readonly onLeaving: () => void }) {
  const panelId = useId();
  const notify = useSnackbar();
  const [asked, setAsked] = useState<McpAccessAction['type'] | null>(null);
  const [text, setText] = useState(user.reason.text);
  const [submitted, setSubmitted] = useState(false);
  const { confirm, done } = useMcpAccessAction(member, by, {
    onDone: ({ type, name }) => notify({ text: type === 'grant' ? t.opsUser.mcpGrantedDone(name) : t.opsUser.mcpRevokedDone(name) }),
    onLeaving,
  });

  const type = member.granted ? 'revoke' : 'grant';
  // A blocked account can only lose the access (RN-BKO-MCPMEM-003).
  if (type === 'grant' && user.blocked) return null;
  // What was asked is gone when the access changed meanwhile.
  const open = asked === type;
  const busy = confirm.isPending || confirm.data === false;
  const words =
    type === 'grant'
      ? { button: t.opsUser.mcpGrant, title: t.opsUser.mcpGrantTitle(user.name), body: t.opsUser.mcpGrantBody(user.name) }
      : { button: t.opsUser.mcpRevoke, title: t.opsUser.mcpRevokeTitle(user.name), body: t.opsUser.mcpRevokeBody };

  const close = () => {
    if (!busy) setAsked(null);
  };
  const ask = () => {
    confirm.reset();
    setSubmitted(false);
    setAsked(type);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (busy || text.trim() === '') return;
    // The kind of reason is the one the record was opened for: the panel only asks for the text.
    const reason = { category: user.reason.category, text: text.trim() };
    const action: McpAccessAction = { type, familyId: member.familyId, memberId: member.memberId, name: user.name, reason };
    confirm.mutate(action, {
      onSuccess: (made) => {
        if (!made) return;
        setAsked(null);
        void done(action);
      },
    });
  };
  return (
    <div className="mfp-inline-confirm" onKeyDown={(event) => event.key === 'Escape' && close()}>
      <Button variant="outline" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => (open ? close() : ask())}>
        {words.button}
      </Button>
      {open ? (
        <div id={panelId} className="mfp-inline-confirm__panel" role="dialog" aria-label={words.title}>
          <p className="mfp-inline-confirm__title">{words.title}</p>
          <p className="mfp-inline-confirm__body">{words.body}</p>
          <form noValidate className="admin-usage__form" onSubmit={submit}>
            <Field
              // The operator has just opened the panel to fill this in.
              autoFocus
              label={t.ops.reason}
              maxLength={200}
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value)}
              {...(submitted && text.trim() === '' ? { error: t.ops.reasonRequired } : {})}
            />
            {type === 'grant' ? <PasskeyNote>{t.ops.passkeyRequired}</PasskeyNote> : null}
            {confirm.error ? (
              <Banner tone="danger" role="alert">
                {failureText(confirm.error)}
              </Banner>
            ) : null}
            <div className="mfp-inline-confirm__actions">
              <Button variant="text" disabled={busy} onClick={close}>
                {t.ops.cancel}
              </Button>
              <Button type="submit" busy={busy}>
                {t.ops.confirm}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function AdultsOnly() {
  const id = useId();
  return (
    <>
      <Button variant="outline" disabled aria-describedby={id}>
        {t.opsUser.mcpGrant}
      </Button>
      <p id={id} className="mfp-text-body-sm mfp-text-secondary admin-usage__band">
        {t.opsUser.mcpAdultsOnly}
      </p>
    </>
  );
}

/** RF-BKO-MCPMEM-001 and -002, in the record of the person. `by`: the operator who is signed in. */
export function McpAccessCard({ user, by, onLeaving }: { readonly user: OpenUser; readonly by: string; readonly onLeaving: () => void }) {
  const { canChange } = useAssistantMonitoring();
  const access = useMcpMember({ userId: user.userId });
  if (access.data === undefined) {
    if (!access.isError) return null;
    return (
      <Card titleAs="h2" title={t.opsUser.mcpAccess}>
        <LoadFailed busy={access.isFetching} onRetry={() => void access.refetch()} />
      </Card>
    );
  }
  const member = access.data;
  return (
    <Card>
      <Situation member={member} />
      {member?.granted ? <Facts member={member} /> : <p className="mfp-card__body">{t.opsUser.mcpNotGrantedBody(user.name)}</p>}
      <div className="admin-usage__mcp-actions">
        {canChange && user.dependent ? <AdultsOnly /> : null}
        {canChange && !user.dependent && member ? <Change user={user} member={member} by={by} onLeaving={onLeaving} /> : null}
        {member && member.history.length > 0 ? (
          <Link className="mfp-button mfp-button--text" to={mcpMemberPath(member.memberId)}>
            {t.opsUser.mcpHistory}
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
