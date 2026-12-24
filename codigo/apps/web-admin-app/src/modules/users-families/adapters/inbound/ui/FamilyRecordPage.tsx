import { Badge, Banner, Card } from '@mfp/ui';
import { Link, useNavigate, useParams } from 'react-router';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { FamilyMember, FamilyRecord } from '../../../domain/records.ts';
import { lastAccess, shortDate } from './dates.ts';
import { FAMILIES_PATH, recordPath } from './paths.ts';
import { BlockBanner, Breadcrumb, Facts, reasonName, RecordFrame, roleName, StatusBadge } from './record-parts.tsx';
import { t } from './texts.ts';
import { useFamilyRecord } from './use-record.ts';
import './users-families.css';

const names = (members: readonly { readonly name: string }[]): string => members.map((m) => m.name).join(', ');

function MemberRow(props: { readonly member: FamilyMember; readonly family: FamilyRecord; readonly now: Date }) {
  const { member, family } = props;
  const invite = family.invites.find((i) => i.memberId === member.id);
  const inviteText = invite && (invite.expired ? t.opsFamily.inviteFrom : t.opsFamily.inviteSent)(shortDate(invite.createdAt));
  const detail = member.account
    ? member.account.email
    : member.role === 'dependent'
      ? t.opsFamily.dependentLine(names(family.members.filter((m) => member.guardians.includes(m.id))))
      : inviteText;
  const situation = member.pending ? (
    <Badge tone="warning">{invite?.expired ? t.ops.statusExpired : t.ops.statusPending}</Badge>
  ) : member.account ? (
    // Blocking the family closes the door to every account in it.
    <StatusBadge of="user" status={family.status === 'blocked' ? 'blocked' : member.account.status} />
  ) : (
    <Badge tone="info">{t.opsFamily.roleDependent}</Badge>
  );
  return (
    <tr>
      <td>
        {member.account ? (
          <Link className="mfp-data-table__row-link" to={recordPath({ kind: 'user', id: member.account.userId })}>
            {member.name}
          </Link>
        ) : (
          member.name
        )}
        <br />
        <span className="mfp-data-table__muted">{detail}</span>
      </td>
      <td>{member.pending ? t.opsFamily.roleInvited : roleName(member.role)}</td>
      <td>{situation}</td>
      <td>{lastAccess(member.lastAccessAt, props.now)}</td>
    </tr>
  );
}

function Record({ family }: { readonly family: FamilyRecord }) {
  const { readOnly, assistantCard } = useUsersFamiliesHost();
  const now = new Date();
  const { block, members, invites } = family;
  const active = members.filter((m) => !m.pending);
  const dependents = active.filter((m) => m.role === 'dependent');
  const counted = (count: number, detail: string): string => (count ? `${count} (${detail})` : '0');
  return (
    <>
      <Breadcrumb current={family.name} />
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsFamily.overline(family.id, family.createdAt ? shortDate(family.createdAt) : '—')}</p>
          <div className="admin-row">
            <h1 className="mfp-text-h1">{family.name}</h1>
            <StatusBadge status={family.status} of="family" />
          </div>
        </div>
      </header>
      {block ? <BlockBanner title={t.opsFamily.blockedSince(lastAccess(block.since, now), block.by)}>{t.opsFamily.blockedReason(reasonName(block.reason))}</BlockBanner> : null}
      {family.hasActiveAdmin ? null : <Banner tone="warning" title={t.opsFamily.noAdmin} />}
      {readOnly ? <Banner>{t.opsFamily.readOnly}</Banner> : null}
      <div className="admin-record">
        <div className="admin-record__column">
          <div className="mfp-data-table__wrap">
            <table className="mfp-data-table">
              <caption>{t.opsFamily.members(String(members.length))}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.opsFamily.member}</th>
                  <th scope="col">{t.opsFamily.role}</th>
                  <th scope="col">{t.ops.status}</th>
                  <th scope="col">{t.ops.lastAccess}</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <MemberRow key={member.id} member={member} family={family} now={now} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="admin-record__column">
          <Card titleAs="h2" title={t.opsSearch.family}>
            <Facts
              items={[
                [t.opsFamily.admins, names(active.filter((m) => m.role === 'admin')) || '—'],
                [t.opsFamily.adultsWithAccount, String(active.filter((m) => m.role !== 'dependent' && m.account).length)],
                [
                  t.opsFamily.pendingInvites,
                  counted(invites.length, invites.map((i) => `${i.name}: ${(i.expired ? t.ops.statusExpired : t.ops.until).toLocaleLowerCase()} ${shortDate(i.expiresAt)}`).join('; ')),
                ],
                [t.opsFamily.dependents, counted(dependents.length, names(dependents))],
              ]}
            />
          </Card>
          {assistantCard?.({
            familyId: family.id,
            name: family.name,
            members: members.map((m) => ({ memberId: m.id, name: m.name, userId: m.account?.userId ?? null, dependent: m.role === 'dependent' })),
          })}
        </div>
      </div>
    </>
  );
}

/** RF-BKO-VISAO-003. The actions on the family and on its members come with RF-BKO-ACAO. */
export function FamilyRecordPage() {
  const { familyId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <RecordFrame key={familyId} id={familyId} record={useFamilyRecord(familyId)} onLeave={() => void navigate(FAMILIES_PATH)}>
      {(family) => <Record family={family} />}
    </RecordFrame>
  );
}
