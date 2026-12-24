import { Badge, Button, Card } from '@mfp/ui';
import { useState } from 'react';
import { Link } from 'react-router';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { FamilyMember } from '../../../domain/records.ts';
import type { Reason } from '../../../domain/reason.ts';
import { clockTime } from './dates.ts';
import { MemberDataTable } from './MemberDataTable.tsx';
import { recordPath } from './paths.ts';
import { ReasonDialog } from './ReasonDialog.tsx';
import { t } from './texts.ts';
import { useReveal } from './use-reveal.ts';

/** The chosen member: what they have in each module (RF-BKO-VISAO-004), and the reveal of their sensitive data (-005). */
export function MemberCard({ familyId, member, reason }: { readonly familyId: string; readonly member: FamilyMember; readonly reason: Reason }) {
  const { readOnly } = useUsersFamiliesHost();
  const { reasons } = useUsersFamiliesDependencies();
  const { until, reveal, busy, failed, reset, hide } = useReveal({ familyId, memberId: member.id });
  const [asking, setAsking] = useState(false);
  const dependent = member.role === 'dependent';
  const close = () => {
    setAsking(false);
    reset();
  };
  return (
    <Card>
      <div className="admin-row admin-row--apart">
        <h2 className="mfp-card__title">{t.opsFamily.memberData(member.name)}</h2>
        {dependent ? <Badge tone="info">{t.opsFamily.dependentData}</Badge> : null}
      </div>
      {member.pending ? null : (
        <>
          {!dependent || !member.account ? <p className="mfp-text-body-sm mfp-text-secondary admin-member__note">{dependent ? t.opsFamily.dependentDataNote : t.opsFamily.memberDataNote}</p> : null}
          <MemberDataTable target={{ familyId, memberId: member.id }} reason={reason} until={until} />
        </>
      )}
      <div className="mfp-card__actions">
        {/* An invited person has no data yet. */}
        {readOnly || member.pending ? null : until ? (
          <>
            <Badge tone="warning">{t.opsFamily.revealedUntil(clockTime(until))}</Badge>
            <Button variant="text" onClick={hide}>
              {t.opsFamily.hideNow}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setAsking(true)}>
            {t.opsFamily.reveal}
          </Button>
        )}
        {member.account ? (
          <Link className="mfp-button mfp-button--text" to={recordPath({ kind: 'user', id: member.account.userId })}>
            {t.opsFamily.openUser}
          </Link>
        ) : null}
      </div>
      {asking ? (
        <ReasonDialog
          title={t.opsFamily.revealTitle(member.name)}
          body={dependent ? t.opsFamily.revealBodyDependent : t.opsFamily.revealBody}
          confirm={t.opsFamily.revealConfirm}
          initial={reasons.current(familyId)}
          busy={busy}
          failed={failed}
          onGive={(reason) => reveal(reason, { onSuccess: close })}
          onClose={close}
        />
      ) : null}
    </Card>
  );
}
