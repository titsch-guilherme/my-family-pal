import { Avatar, Chip } from '@mfp/ui';
import type { BoardContext } from '../../../domain/board.ts';
import { t } from './texts.ts';
import { nameOf, toneOf } from './view.ts';

interface WhoseTasksProps {
  readonly context: BoardContext;
  readonly memberIds: ReadonlyArray<string>;
  readonly member: string | null;
  readonly onMember: (memberId: string | null) => void;
  /** The day shows everybody together; the week on a phone, one member at a time (RN-TAR-QUADRO-006). */
  readonly everybody: boolean;
  /** What the choice is about, when it is not the tasks. There the faces wrap, as in the prototypes of stars and rewards. */
  readonly label?: string;
}

/** Whose tasks to show on the phone and the tablet, where the groups do not fit side by side (RF-TAR-QUADRO-001 C03). */
export function WhoseTasks({ context, memberIds, member, onMember, everybody, label }: WhoseTasksProps) {
  return (
    <div className={label ? 'tk-chips' : 'tk-scroll'} role="group" aria-label={label ?? t.tasks.whose}>
      {everybody ? (
        <Chip selected={member === null} onClick={() => onMember(null)}>
          {t.foods.all}
        </Chip>
      ) : null}
      {memberIds.map((memberId) => (
        <Chip key={memberId} selected={member === memberId} icon={<Avatar size="sm" name={nameOf(context, memberId)} tone={toneOf(context, memberId)} />} onClick={() => onMember(memberId)}>
          {memberId === context.memberId ? t.nutrition.you : nameOf(context, memberId)}
        </Chip>
      ))}
    </div>
  );
}
