// Reading the task box and keeping a task in it (RF-TAR-MODELO-001), from the form and from the options of a task.

import { Button, Dialog, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import type { BoardContext, Occurrence } from '../../../domain/board.ts';
import { formOf } from '../../../domain/task-form.ts';
import { isSameTemplate, templateOf, type TemplateContent } from '../../../domain/template.ts';
import { TaskRefusedError, type TasksGateway } from '../../../domain/tasks-gateway.ts';
import { t } from './texts.ts';
import { keys } from './use-board.ts';
import { useTaskCommand } from './use-task-form.ts';

export function useTemplates(context: BoardContext | null | undefined) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: keys.templates(familyId), queryFn: ({ signal }) => gateway.listTemplates({ familyId }, { signal }), enabled: familyId !== '' });
}

export type IfExists = 'replace' | 'another';

/** `false` when the box is full. Without `ifExists`, one with the same type and title is refused (`templateExists`). */
export const keepTemplate = async (gateway: TasksGateway, familyId: string, template: TemplateContent, ifExists?: IfExists): Promise<boolean> => {
  const same = ifExists === 'replace' ? (await gateway.listTemplates({ familyId })).find((other) => isSameTemplate(other, template)) : undefined;
  try {
    await gateway.saveTemplate({ familyId, template, ...(same ? { replaceTemplateId: same.templateId } : ifExists ? { allowDuplicate: true } : {}) });
    return true;
  } catch (error) {
    if (error instanceof TaskRefusedError && error.reason === 'boxFull') return false;
    // Somebody deleted the one to replace: there is nothing equal any more, and what is missing is not the task.
    if (same && error instanceof TaskRefusedError && error.reason === 'gone') return keepTemplate(gateway, familyId, template, 'another');
    throw error;
  }
};

interface DuplicateProps {
  readonly title: string;
  readonly busy: boolean;
  readonly onChoose: (ifExists: IfExists) => void;
  readonly onDontKeep: () => void;
  readonly onClose: () => void;
}

/** RF-TAR-MODELO-001 C02 (prototype FormularioTarefa, state modeloRepetido). */
export const DuplicateTemplate = ({ title, busy, onChoose, onDontKeep, onClose }: DuplicateProps) => (
  <Dialog
    open
    className="tk-stacked"
    dismissible={!busy}
    title={t.taskForm.templateExistsTitle(title)}
    body={t.taskForm.templateExistsBody}
    onClose={onClose}
    actions={
      <>
        <Button variant="secondary" disabled={busy} onClick={() => onChoose('replace')}>
          {t.taskForm.replace}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => onChoose('another')}>
          {t.taskForm.saveAnother}
        </Button>
        <Button variant="text" disabled={busy} onClick={onDontKeep}>
          {t.taskForm.dontSave}
        </Button>
      </>
    }
  />
);

/** "Guardar na caixa de tarefas" of a task that exists. */
export function useKeepTask(context: BoardContext, today: string, onKept: () => void) {
  const command = useTaskCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const [repeated, setRepeated] = useState<Occurrence | null>(null);
  const keep = (o: Occurrence, ifExists?: IfExists) => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    let full = false;
    return command.mutate(
      async (gateway, familyId) => {
        const task = await gateway.getTask({ familyId, seriesId: o.seriesId, occurrenceKey: o.occurrenceKey, today });
        full = !(await keepTemplate(gateway, familyId, templateOf(formOf(task, today)), ifExists));
      },
      {
        onSuccess: () => {
          setRepeated(null);
          snackbar({ text: full ? t.taskBox.full : t.taskBox.savedToast(o.title) });
          if (!full) onKept();
        },
        onError: (error) => {
          const reason = error instanceof TaskRefusedError ? error.reason : null;
          if (reason === 'templateExists') return setRepeated(o);
          setRepeated(null);
          return snackbar({ text: reason === 'gone' ? t.tasks.gone : t.common.network });
        },
      },
    );
  };
  const close = () => setRepeated(null);
  const dialog = repeated ? <DuplicateTemplate title={repeated.title} busy={command.isPending} onChoose={(ifExists) => keep(repeated, ifExists)} onDontKeep={close} onClose={close} /> : null;
  return { keep, dialog } as const;
}
