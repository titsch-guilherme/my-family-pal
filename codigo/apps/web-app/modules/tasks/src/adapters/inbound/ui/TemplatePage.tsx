// Changes a template of the task box (prototype CaixaTarefas, state editar; RF-TAR-MODELO-003 C01).

import { ActionDock, Banner, Button, Dialog, EmptyState, SkeletonList, isWaitingForNetwork, useOnlineStatus } from '@mfp/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import type { BoardContext } from '../../../domain/board.ts';
import type { TaskForm } from '../../../domain/task-form.ts';
import { formOfTemplate, templateChanges, validateTemplate, type TaskTemplate } from '../../../domain/template.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { BOX_PATH } from './AddTask.tsx';
import { FormShell } from './FormShell.tsx';
import { useTemplates } from './task-box.tsx';
import { TemplateFields, TitleAndIcon } from './TaskFormFields.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { keys, useBoardContext, useToday } from './use-board.ts';
import { useFocusOnError, useTaskCommand } from './use-task-form.ts';

function TemplateForm({ context, template, today }: { readonly context: BoardContext; readonly template: TaskTemplate; readonly today: string }) {
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const command = useTaskCommand(context);
  const client = useQueryClient();
  const [before] = useState(() => formOfTemplate(template, today));
  const [form, setForm] = useState(before);
  const [tried, setTried] = useState(0);
  const [offline, setOffline] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const root = useFocusOnError(tried);
  const leave = () => void navigate(BOX_PATH, { replace: true });
  const changes = templateChanges(before, form);
  const dirty = Object.keys(changes).length > 0;

  const save = () => {
    setOffline(!online);
    setTried((n) => n + 1);
    if (validateTemplate(form).length > 0 || !online || command.isPending) return;
    if (!dirty) return leave();
    const { templateId } = template;
    command.mutate(
      async (gateway, familyId) => {
        const update = (expectedVersion: number) => gateway.updateTemplate({ familyId, templateId, changes, expectedVersion });
        try {
          await update(template.version);
        } catch (error) {
          if (!(error instanceof TaskRefusedError && error.reason === 'changed')) throw error;
          // Only the changed fields are sent, so what somebody else changed in the others stays.
          const now = (await gateway.listTemplates({ familyId })).find((x) => x.templateId === templateId);
          if (now) await update(now.version);
        }
      },
      {
        onSuccess: () => {
          // The box is read again, and until then it has what was just saved: a tap on the template fills the task in with it.
          client.setQueryData<ReadonlyArray<TaskTemplate>>(keys.templates(context.familyId), (box) => box?.map((x) => (x.templateId === templateId ? { ...x, ...changes } : x)));
          // Writing it makes the box look just read, and leaving stops the read that was going on: asked for again, what somebody else changed shows too.
          command.readAgain();
          leave();
        },
        // Out of the box while it was being changed: the box shows what there is.
        onError: (error) => void (error instanceof TaskRefusedError && error.reason === 'gone' && leave()),
      },
    );
  };

  const fields = { context, today, form, editing: true, errors: tried > 0 ? validateTemplate(form) : [], onChange: (next: Partial<TaskForm>) => setForm((now) => ({ ...now, ...next })) };
  return (
    <FormShell
      title={t.taskBox.edit}
      onBack={() => (dirty ? setLeaving(true) : leave())}
      onSubmit={save}
      dock={
        <ActionDock>
          <Button size="lg" type="submit" form="task-form" busy={command.isPending}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="tk-form" ref={root}>
        {(offline && !online) || command.isError ? (
          <Banner tone="danger" role="alert">
            {offline && !online ? t.planner.offlineForm : t.common.network}
          </Banner>
        ) : null}
        <TitleAndIcon {...fields} />
        <TemplateFields {...fields} />
      </div>
      {leaving ? (
        <Dialog
          open
          title={t.planner.leaveTitle}
          body={t.taskForm.leaveBody}
          onClose={() => setLeaving(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setLeaving(false)}>
                {t.planner.keepEditing}
              </Button>
              <Button variant="danger" onClick={leave}>
                {t.planner.leave}
              </Button>
            </>
          }
        />
      ) : null}
    </FormShell>
  );
}

/** `/tasks/box/:templateId/edit`. */
export function TemplatePage() {
  const today = useToday();
  const navigate = useNavigate();
  const { templateId } = useParams();
  const context = useBoardContext();
  const templates = useTemplates(context.data?.isAdult ? context.data : null);
  // The one the form opened with: the box is read again while the form is open.
  const template = templates.data?.find((x) => x.templateId === templateId);

  if (context.data && !context.data.isAdult) return <Navigate to="/tasks" replace />;
  if (context.data && template) return <TemplateForm key={templateId} context={context.data} template={template} today={today} />;
  if (templates.isSuccess && !templates.isFetching) return <Navigate to={BOX_PATH} replace />;

  return (
    <FormShell title={t.taskBox.edit} onBack={() => void navigate(BOX_PATH, { replace: true })}>
      {isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(templates)) ? (
        <EmptyState role="status" title={t.data.offlineAction} />
      ) : context.isLoadingError || templates.isLoadingError || (context.isSuccess && !context.isFetching && !context.data) ? (
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void (context.data ? templates.refetch() : context.refetch())}>{t.common.retry}</Button>} />
      ) : (
        <SkeletonList label={t.common.loading} chip={false} />
      )}
    </FormShell>
  );
}
