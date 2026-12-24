import { Badge, Button, type BadgeTone } from '@mfp/ui';
import { inviteExpired, type TeamMember } from '../../../domain/team.ts';
import type { TeamRequest } from './TeamActionDialog.tsx';
import { roleNames, t } from './texts.ts';

const MINUTE_MS = 60_000;

const lastAccess = (at: Date | null, now: Date): string => {
  if (!at) return '—';
  if (now.getTime() - at.getTime() < 5 * MINUTE_MS) return t.opsTeam.now;
  const language = document.documentElement.lang || 'pt-BR';
  const time = at.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' });
  const day = at.toDateString() === now.toDateString() ? new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(0, 'day') : at.toLocaleDateString(language);
  return `${day}, ${time}`;
};

const secondFactor = ({ hasPasskey, hasAuthenticator }: TeamMember): string => {
  if (hasPasskey && hasAuthenticator) return t.opsTeam.passkeyAndApp;
  if (hasPasskey) return t.opsTeam.factorPasskey;
  return hasAuthenticator ? t.opsTeam.factorApp : t.ops.statusPending;
};

const situation = (member: TeamMember, now: Date): { readonly text: string; readonly tone: BadgeTone } => {
  if (member.status === 'active') return { text: t.ops.statusActive, tone: 'success' };
  if (member.status === 'deactivated') return { text: t.ops.statusDeactivated, tone: 'neutral' };
  return inviteExpired(member, now) ? { text: t.ops.statusExpired, tone: 'danger' } : { text: t.opsTeam.inviteSent, tone: 'warning' };
};

export function TeamTable(props: { readonly members: readonly TeamMember[]; readonly selected: string | null; readonly onRequest: (request: TeamRequest) => void }) {
  const now = new Date();
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <thead>
          <tr>
            <th scope="col">{t.opsTeam.operator}</th>
            <th scope="col">{t.opsTeam.role}</th>
            <th scope="col">{t.opsTeam.secondFactor}</th>
            <th scope="col">{t.ops.lastAccess}</th>
            <th scope="col">{t.ops.status}</th>
            <th scope="col">
              <span className="mfp-visually-hidden">{t.opsTeam.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {props.members.map((member) => {
            const { text, tone } = situation(member, now);
            const action = (type: Exclude<TeamRequest['type'], 'invite'>, label: string) => (
              <Button variant="text" size="sm" aria-label={`${label}: ${member.name}`} onClick={() => props.onRequest({ type, member })}>
                {label}
              </Button>
            );
            return (
              <tr key={member.id} aria-selected={member.id === props.selected ? true : undefined}>
                <td>
                  {member.name}
                  <br />
                  <span className="mfp-data-table__muted">{member.email}</span>
                </td>
                <td>{roleNames(member.roles)}</td>
                <td>{secondFactor(member)}</td>
                <td>{lastAccess(member.lastAccessAt, now)}</td>
                <td>
                  <Badge tone={tone}>{text}</Badge>
                </td>
                <td>
                  {member.status === 'deactivated' ? null : (
                    <div className="admin-team__actions">
                      {action('change-roles', t.opsTeam.changeRole)}
                      {action('reset-factors', t.opsTeam.resetFactors)}
                      {action('deactivate', t.ops.deactivate)}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
