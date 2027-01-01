// Deleting a task (prototype QuadroTarefas, states excluir and excluirTudo; RF-TAR-QUADRO-008): always asks, and says
// what is lost (RN-TAR-QUADRO-016).

import { Button, Dialog, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import type { BoardContext, Occurrence } from '../../../domain/board.ts';
import type { TaskDeletion } from '../../../domain/task.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { recurrenceText } from './format.ts';
import { refusalText } from './refusal-text.ts';
import { t } from './texts.ts';
import { useTaskDetail } from './use-board.ts';
import { useTaskCommand } from './use-task-form.ts';

interface DeleteProps {
  readonly context: BoardContext;
  readonly occurrence: Occurrence;
  readonly today: string;
  readonly onClose: () => void;
}

export function DeleteTask({ context, occurrence: o, today, onClose }: DeleteProps) {
  const { task } = useTaskDetail(context, o, today);
  const [everything, setEverything] = useState(false);
  const command = useTaskCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const busy = command.isPending;

  const remove = (scope: TaskDeletion['scope']) => {
    if (!online) return snackbar({ text: t.timer.offline });
    return command.mutate((gateway, familyId) => gateway.deleteTask({ familyId, seriesId: o.seriesId, occurrenceKey: o.occurrenceKey, scope, today }), {
      onSuccess: () => {
        onClose();
        // "Only this one" leaves the board by itself; the others are said, because they reach other days.
        if (scope !== 'this') snackbar({ text: t.tasks.deletedToast(o.title) });
      },
      onError: (error) => {
        const reason = error instanceof TaskRefusedError ? error.reason : null;
        // Marked or deleted meanwhile: what was on the screen no longer holds.
        if (reason === 'gone' || reason === 'marked') {
          command.readAgain();
          onClose();
        }
        snackbar({ text: reason === 'gone' ? t.tasks.gone : (refusalText(reason) ?? t.common.network) });
      },
    });
  };
  const cancel = (
    <Button variant="text" disabled={busy} onClick={onClose}>
      {t.common.cancel}
    </Button>
  );

  if (everything || !o.recurring) {
    return (
      <Dialog
        open
        dismissible={!busy}
        title={o.recurring ? t.tasks.deleteAllTitle(o.title) : t.planner.deleteItemTitle(o.title)}
        body={t.tasks.deleteAllBodyPlain}
        onClose={onClose}
        actions={
          <>
            {cancel}
            <Button variant="danger" busy={busy} onClick={() => remove('all')}>
              {o.recurring ? t.tasks.deleteAll : t.common.delete}
            </Button>
          </>
        }
      />
    );
  }
  return (
    <Dialog
      open
      className="tk-stacked"
      dismissible={!busy}
      title={t.planner.deleteItemTitle(o.title)}
      body={task?.recurrence ? t.tasks.deleteRepeats(recurrenceText(task.recurrence, task.date)) : undefined}
      onClose={onClose}
      actions={
        <>
          {o.state === 'todo' || o.state === 'pending' ? (
            <Button variant="secondary" disabled={busy} onClick={() => remove('this')}>
              {o.date === today ? t.tasks.deleteThis : t.tasks.onlyThis}
            </Button>
          ) : null}
          <Button variant="secondary" disabled={busy} onClick={() => remove('thisAndFollowing')}>
            {t.tasks.deleteFollowing}
          </Button>
          <Button variant="danger" disabled={busy} onClick={() => setEverything(true)}>
            {t.tasks.deleteAll}
          </Button>
          {cancel}
        </>
      }
    />
  );
}
