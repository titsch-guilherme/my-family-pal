// The health notice of a dependent's goals (RN-SAU-OBJETIVO-009): before the first creation and before an edit, on every
// way into the forms. It is written for the guardian, so the dependent with an account of their own does not see it (DEC-643).

import { Dialog } from '@mfp/ui';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useState } from 'react';
import type { Household, Member } from '../../../domain/health.ts';
import { t } from './texts.ts';

/** Who said "Entendi", and about whom: as in the Android app, it is not asked again while the app is open. */
const accepted = new Set<string>();
const keyOf = (household: Household, member: Member) => `${household.viewerMemberId}|${member.memberId}`;

export const forgetDependentNotices = (): void => accepted.clear();
onFamilyForgotten(forgetDependentNotices);

export const needsDependentNotice = (household: Household, member: Member): boolean =>
  member.kind === 'dependent' && household.viewerKind !== 'dependent' && !accepted.has(keyOf(household, member));

interface Props {
  readonly household: Household;
  readonly member: Member;
  readonly open: boolean;
  readonly onCancel: () => void;
  readonly onAccept?: () => void;
}

export function DependentNotice({ household, member, open, onCancel, onAccept }: Props) {
  // What was accepted lives outside React: this shows it at once.
  const [, setAccepted] = useState(0);
  const accept = () => {
    accepted.add(keyOf(household, member));
    setAccepted((n) => n + 1);
    onAccept?.();
  };
  return (
    <Dialog
      open={open && (onAccept !== undefined || needsDependentNotice(household, member))}
      alert={false}
      title={t.goals.dependentWarningTitle(member.displayName)}
      body={t.goals.dependentWarningBody}
      onClose={onCancel}
      actions={
        <>
          <button type="button" className="mfp-button mfp-button--text" onClick={onCancel}>
            {t.common.cancel}
          </button>
          <button type="button" className="mfp-button mfp-button--primary" onClick={accept}>
            {t.common.gotIt}
          </button>
        </>
      }
    />
  );
}
