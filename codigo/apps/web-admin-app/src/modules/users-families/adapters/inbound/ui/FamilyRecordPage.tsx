import { Badge, Banner, Button, Card } from '@mfp/ui';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { FamilyMember, FamilyRecord } from '../../../domain/records.ts';
import { lastAccess, shortDate } from './dates.ts';
import { FAMILIES_PATH, recordPath, type CameFromMember } from './paths.ts';
import { MemberCard } from './MemberCard.tsx';
import { reasonName } from './ReasonDialog.tsx';
import { BlockBanner, Breadcrumb, Facts, RecordFrame, roleName, StatusBadge } from './record-parts.tsx';
import { t } from './texts.ts';
import { TimelineList } from './Timeline.tsx';
import { useFamilyRecord } from './use-record.ts';
import './users-families.css';

const names = (members: readonly { readonly name: string }[]): string => members.map((m) => m.name).join(', ');

function MemberRow(props: { readonly member: FamilyMember; readonly family: FamilyRecord; readonly now: Date; readonly selected: boolean; readonly onSelect: () => void }) {
  const { member, family } = props;
  const invite = family.invites.find((i) => i.memberId === member.id);
  const inviteText = invite && (invite.expired ? t.opsFamily.inviteFrom : t.opsFamily.inviteSent)(shortDate(invite.createdAt));
  const guardians = names(family.members.filter((m) => member.guardians.includes(m.id)));
  const { account } = member;
  const detail =
    member.role === 'dependent'
      ? account
        ? t.opsFamily.guardiansLine(account.email ?? '—', guardians)
        : t.opsFamily.dependentLine(guardians)
      : account
        ? account.email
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
    <tr aria-selected={props.selected}>
      <td>
        <Button variant="text" size="sm" className="admin-pick" aria-pressed={props.selected} onClick={props.onSelect}>
          {member.name}
        </Button>
        <br />
        <span className="mfp-data-table__muted">{detail}</span>
      </td>
      <td>{member.pending ? t.opsFamily.roleInvited : roleName(member.role)}</td>
      <td>{situation}</td>
      <td>{lastAccess(member.lastAccessAt, props.now)}</td>
    </tr>
  );
}

function Record({ family, reason }: { readonly family: FamilyRecord; readonly reason: Reason }) {
  const { readOnly, assistantCard } = useUsersFamiliesHost();
  const now = new Date();
  const { block, members, invites } = family;
  // Coming from the record of a member, that member is already chosen.
  const from = (useLocation().state as CameFromMember | null)?.fromUserId;
  const [picked, pick] = useState<string | null>(null);
  const selected = members.find((m) => (picked ? m.id === picked : m.account && m.account.userId === from)) ?? members[0];
  const active = members.filter((m) => !m.pending);
  const dependents = active.filter((m) => m.role === 'dependent');
  const counted = (count: number, detail: string): string => (count ? `${count} (${detail})` : '0');
  return (
    <>
      <Breadcrumb current={picked && selected ? selected.name : family.name} {...(picked ? { via: { to: recordPath({ kind: 'family', id: family.id }), name: family.name } } : {})} />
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
                  <MemberRow key={member.id} member={member} family={family} now={now} selected={member === selected} onSelect={() => pick(member.id)} />
                ))}
              </tbody>
            </table>
          </div>
          {selected ? <MemberCard key={selected.id} familyId={family.id} member={selected} reason={reason} /> : null}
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
            familyName: family.name,
            reason: { category: reason.kind, text: reason.text },
            members: members.map((m) => ({ memberId: m.id, displayName: m.name, userId: m.account?.userId ?? null, kind: m.role === 'dependent' ? ('dependent' as const) : ('adult' as const) })),
          })}
          <Card titleAs="h2" title={t.opsFamily.timeline}>
            <TimelineList owner={{ familyId: family.id }} reason={reason} nameOf={(id) => members.find((m) => m.id === id)?.name} />
          </Card>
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
      {(family, reason) => <Record family={family} reason={reason} />}
    </RecordFrame>
  );
}
