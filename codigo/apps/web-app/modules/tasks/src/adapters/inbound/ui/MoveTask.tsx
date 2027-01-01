// The two shortcuts of the options of a chore (prototype QuadroTarefas, states acoes and acoesUnica): somebody else does
// it only this time, or it goes to another date. Both are an edit (RF-TAR-QUADRO-007), without going through the form.

import { Avatar, Button, ListItem, Sheet, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import type { BoardContext, Occurrence } from '../../../domain/board.ts';
import type { TaskChanges, TaskDetail } from '../../../domain/task.ts';
import { dateChange } from '../../../domain/task-form.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { TaskDate } from './TaskFormFields.tsx';
import { refusalText } from './refusal-text.ts';
import { t } from './texts.ts';
import { useTaskDetail } from './use-board.ts';
import { useTaskCommand } from './use-task-form.ts';
import { nameWithYou, toneOf } from './view.ts';

interface MoveProps {
  readonly context: BoardContext;
  readonly occurrence: Occurrence;
  readonly today: string;
  readonly onClose: () => void;
}

/** One change of only this time; the board reads itself again. */
function useMove({ context, occurrence: o, today, onClose }: MoveProps) {
  const { task } = useTaskDetail(context, o, today);
  const command = useTaskCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const move = (changes: TaskChanges, { version }: TaskDetail) => {
    if (!online) return snackbar({ text: t.timer.offline });
    return command.mutate((gateway, familyId) => gateway.updateTask({ familyId, seriesId: o.seriesId, occurrenceKey: o.occurrenceKey, scope: 'this', changes, today, expectedVersion: version }), {
      onSuccess: onClose,
      onError: (error) => {
        const reason = error instanceof TaskRefusedError ? error.reason : null;
        // Changed, marked or deleted meanwhile: what was on the screen no longer holds.
        if (reason === 'gone' || reason === 'changed' || reason === 'marked') {
          command.readAgain();
          onClose();
        }
        snackbar({ text: reason === 'gone' ? t.tasks.gone : reason === 'changed' ? t.taskForm.conflictOther : (refusalText(reason) ?? t.common.network) });
      },
    });
  };
  return { task, move, busy: command.isPending } as const;
}

export function PassOn(props: MoveProps) {
  const { context, occurrence: o, onClose } = props;
  const { task, move, busy } = useMove(props);
  return (
    <Sheet open title={t.tasks.reassign} onClose={onClose} closeLabel={t.common.close}>
      <p className="tk-note">{`${o.title} · ${t.tasks.reassignHint}`}</p>
      <ul className="mfp-list">
        {context.members
          .filter(({ memberId }) => memberId !== o.memberId)
          .map(({ memberId, displayName }) => (
            <li key={memberId}>
              <ListItem
                as="button"
                type="button"
                disabled={busy || !task}
                leading={<Avatar name={displayName} tone={toneOf(context, memberId)} />}
                title={nameWithYou(context, memberId)}
                onClick={() => task && move({ assignment: { kind: 'members', memberIds: [memberId] } }, task)}
              />
            </li>
          ))}
      </ul>
    </Sheet>
  );
}

export function ChangeDate(props: MoveProps) {
  const { occurrence: o, today, onClose } = props;
  const { task, move, busy } = useMove(props);
  const [date, setDate] = useState(o.date ?? '');
  return (
    <Sheet
      open
      title={t.tasks.changeDate}
      onClose={onClose}
      closeLabel={t.common.close}
      actions={
        <Button busy={busy} disabled={!task} onClick={() => task && (date === (o.date ?? '') ? onClose() : move(dateChange(task, date), task))}>
          {t.common.save}
        </Button>
      }
    >
      <p className="tk-note">{o.title}</p>
      <TaskDate label={t.taskForm.date} optionalLabel={t.common.optional} emptyText={t.tasks.noDate} clearLabel={t.tasks.noDate} value={date} today={today} onChange={setDate} />
    </Sheet>
  );
}
