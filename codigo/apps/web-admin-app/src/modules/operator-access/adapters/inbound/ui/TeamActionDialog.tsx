import { Banner, Button, Checkbox, Dialog, Field, SelectField } from '@mfp/ui';
import { useId, useState, type FormEvent } from 'react';
import { OPERATOR_ROLES, type OperatorRole } from '../../../domain/operator.ts';
import type { ReasonKind, TeamAction, TeamMember } from '../../../domain/team.ts';
import { invalidFields, type FormField } from '../../../domain/team-form.ts';
import { roleName, t } from './texts.ts';

/** What the operator chose to do; `member` is who it is about. */
export type TeamRequest = { readonly type: 'invite' } | { readonly type: Exclude<TeamAction['type'], 'invite'>; readonly member: TeamMember };

const ASKED: Record<TeamAction['type'], readonly FormField[]> = {
  invite: ['name', 'email', 'roles', 'reason'],
  'change-roles': ['roles', 'reason'],
  'reset-factors': ['reason'],
  deactivate: ['reason'],
};

const wordsOf = (request: TeamRequest) => {
  if (request.type === 'invite') return { title: t.opsTeam.invite, confirm: t.opsTeam.sendInvite };
  const { name } = request.member;
  if (request.type === 'change-roles') return { title: t.opsTeam.changeRoleTitle(name), confirm: t.ops.confirm };
  if (request.type === 'reset-factors') return { title: t.opsTeam.resetTitle(name), body: t.opsTeam.resetBody(name), confirm: t.opsTeam.reset };
  return { title: t.opsTeam.deactivateTitle(name), body: t.opsTeam.deactivateBody(name), confirm: t.ops.deactivate };
};

const PasskeyNote = () => (
  <p className="mfp-inline-confirm__passkey">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2 20 3M17 6l3 3" />
    </svg>
    {t.ops.passkeyRequired}
  </p>
);

export interface TeamActionDialogProps {
  readonly request: TeamRequest;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onConfirm: (action: TeamAction) => void;
  readonly onClose: () => void;
}

export function TeamActionDialog({ request, busy, error, onConfirm, onClose }: TeamActionDialogProps) {
  const formId = useId();
  const rolesErrorId = useId();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roles, setRoles] = useState<readonly OperatorRole[]>(request.type === 'invite' ? ['read-only'] : request.member.roles);
  const [kind, setKind] = useState<ReasonKind>('other');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const invalid = invalidFields({ name, email, roles, reason }, ASKED[request.type]);
  const errorOf = (field: FormField, text: string) => (submitted && invalid.includes(field) ? { error: text } : {});
  const words = wordsOf(request);
  const danger = request.type === 'reset-factors' || request.type === 'deactivate';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (invalid.length > 0 || busy) return;
    const why = { kind, text: reason.trim() };
    if (request.type === 'invite') onConfirm({ type: 'invite', name: name.trim(), email: email.trim().toLowerCase(), roles, reason: why });
    else {
      const about = { memberId: request.member.id, name: request.member.name, reason: why };
      onConfirm(request.type === 'change-roles' ? { type: 'change-roles', ...about, roles } : { type: request.type, ...about });
    }
  };
  const toggle = (role: OperatorRole) => setRoles(OPERATOR_ROLES.filter((r) => (r === role ? !roles.includes(r) : roles.includes(r))));
  const rolesError = errorOf('roles', t.opsTeam.rolesRequired).error;

  return (
    <Dialog
      open
      alert={danger}
      dismissible={!busy}
      title={words.title}
      body={words.body}
      onClose={onClose}
      className="admin-team__dialog"
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.ops.cancel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} type="submit" form={formId} busy={busy}>
            {words.confirm}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate className="admin-team__form" onSubmit={submit}>
        {request.type === 'invite' ? (
          <>
            <Field label={t.opsTeam.name} maxLength={120} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} {...errorOf('name', t.opsTeam.nameRequired)} />
            <Field
              label={t.opsTeam.workEmail}
              type="email"
              maxLength={254}
              autoComplete="off"
              help={t.opsTeam.emailHelp}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...errorOf('email', t.opsTeam.emailInvalid)}
            />
          </>
        ) : null}
        {ASKED[request.type].includes('roles') ? (
          <fieldset className={rolesError ? 'mfp-field mfp-field--error admin-team__roles' : 'mfp-field admin-team__roles'} aria-describedby={rolesError ? rolesErrorId : undefined}>
            <legend className="mfp-field__label">{t.opsTeam.roles}</legend>
            <div className="admin-team__role-list">
              {OPERATOR_ROLES.map((role) => (
                <Checkbox key={role} label={roleName(role)} checked={roles.includes(role)} onChange={() => toggle(role)} />
              ))}
            </div>
            {rolesError ? (
              <p className="mfp-field__error" id={rolesErrorId} role="alert">
                {rolesError}
              </p>
            ) : null}
          </fieldset>
        ) : null}
        {request.type === 'change-roles' ? <p className="mfp-dialog__body">{t.opsTeam.changeRoleBody}</p> : null}
        <SelectField
          label={t.ops.reasonType}
          value={kind}
          onChange={(e) => setKind(e.target.value as ReasonKind)}
          options={[
            { value: 'other', label: t.ops.reasonOther },
            { value: 'support', label: t.ops.reasonSupport },
            { value: 'privacy', label: t.ops.reasonPrivacy },
            { value: 'abuse', label: t.ops.reasonAbuse },
            { value: 'data-correction', label: t.ops.reasonDataCorrection },
          ]}
        />
        <Field label={t.ops.reason} maxLength={200} autoComplete="off" value={reason} onChange={(e) => setReason(e.target.value)} {...errorOf('reason', t.ops.reasonRequired)} />
        {request.type === 'invite' ? <p className="mfp-dialog__body">{t.opsTeam.inviteNote}</p> : null}
        <PasskeyNote />
        {error ? (
          <Banner tone="danger" role="alert">
            {error}
          </Banner>
        ) : null}
      </form>
    </Dialog>
  );
}
