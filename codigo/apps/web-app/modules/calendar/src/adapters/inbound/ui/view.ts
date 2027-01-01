import type { AvatarStackPerson, AvatarTone } from '@mfp/ui';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { t } from './texts.ts';

export const nameOf = ({ members }: FamilyContext, memberId: string | null): string => members.find((m) => m.memberId === memberId)?.displayName ?? '';

export const nameWithYou = (context: FamilyContext, memberId: string): string => `${nameOf(context, memberId)}${memberId === context.memberId ? ` ${t.common.youSuffix}` : ''}`;

export const ownerText = (context: FamilyContext, ownerMemberId: string | null): string => (ownerMemberId === null ? t.planner.wholeFamily : nameOf(context, ownerMemberId));

/** The member's colour on every screen: their place in the family. */
export const toneOf = ({ members }: FamilyContext, memberId: string): AvatarTone => ((Math.max(0, members.findIndex((m) => m.memberId === memberId)) % 4) + 1) as AvatarTone;

/** Who takes part and is still in the family, as faces. */
export const peopleOf = (context: FamilyContext, memberIds: ReadonlyArray<string>): AvatarStackPerson[] =>
  memberIds.flatMap((id) => {
    const name = nameOf(context, id);
    return name ? [{ id, name, tone: toneOf(context, id) }] : [];
  });
