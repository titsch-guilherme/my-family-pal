// Member chips of Alimentação (prototypes Diario and MetaNutricional, `members`): whose diary or target is shown.

import { Avatar, type AvatarTone, Chip, ChipGroup } from '@mfp/ui';
import type { FoodsContext } from '../../../../domain/food.ts';
import { t } from '../texts.ts';

export function MemberChips({ context, memberId, onPick }: { readonly context: FoodsContext; readonly memberId: string; readonly onPick: (memberId: string) => void }) {
  const members = context.members ?? [];
  if (members.length < 2) return null;
  return (
    <ChipGroup label={t.nutrition.whoseData} single className="mfp-nutri-members">
      {members.map((m, i) => (
        <Chip key={m.memberId} mode="radio" selected={m.memberId === memberId} onClick={() => onPick(m.memberId)}>
          {/* Avatar tone by the member's place in the list, as in the health sections. */}
          <Avatar name={m.displayName} size="sm" tone={((i % 4) + 1) as AvatarTone} />
          {m.memberId === context.memberId ? t.nutrition.you : m.displayName}
        </Chip>
      ))}
    </ChipGroup>
  );
}
