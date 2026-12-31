// The task box: the family's templates, to create again in a few taps (prototype CaixaTarefas; RF-TAR-MODELO-002, -003).

import { ActionDock, Button, Dialog, EmptyState, IconButton, ListItem, ListItemContent, ListItemIcon, Screen, Sheet, SkeletonList, TopBar, iconButtonClass, isWaitingForNetwork, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import type { BoardContext } from '../../../domain/board.ts';
import type { TaskTemplate } from '../../../domain/template.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { AddTask, BOX_PATH } from './AddTask.tsx';
import { habitRule, localClock } from './format.ts';
import { Glyph, ICON, taskIcon } from './icons.tsx';
import { useTemplates } from './task-box.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { useBoardContext } from './use-board.ts';
import { useTaskCommand } from './use-task-form.ts';

const fillPath = ({ templateId }: TaskTemplate) => `/tasks/new?${new URLSearchParams({ template: templateId })}`;

/** "Rotina · todo dia, manhã e noite". */
const summary = ({ type, recurrence, dayParts, localTime }: TaskTemplate): string => {
  const rule = recurrence ? habitRule({ recurrence, date: null, dayParts }) : t.planner.noRepeat.toLowerCase();
  const when = localTime && localClock(localTime);
  return `${type === 'routine' ? t.planner.routineKind : t.planner.choreKind} · ${[rule, when].filter(Boolean).join(', ')}`;
};

function Options({ template, onDelete, onClose }: { readonly template: TaskTemplate; readonly onDelete: () => void; readonly onClose: () => void }) {
  const navigate = useNavigate();
  const options = [
    [ICON.plus, t.taskBox.create, () => void navigate(fillPath(template))],
    [ICON.edit, t.taskBox.edit, () => void navigate(`${BOX_PATH}/${encodeURIComponent(template.templateId)}/edit`)],
    [ICON.trash, t.taskBox.delete, onDelete],
  ] as const;
  return (
    <Sheet open title={template.title} closeLabel={t.common.close} onClose={onClose}>
      <ul className="mfp-list">
        {options.map(([icon, title, onSelect]) => (
          <li key={title}>
            <ListItem
              as="button"
              type="button"
              className={icon === ICON.trash ? 'tk-danger' : undefined}
              leading={
                <ListItemIcon>
                  <Glyph d={icon} />
                </ListItemIcon>
              }
              title={title}
              onClick={onSelect}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function DeleteTemplate({ context, template, onClose }: { readonly context: BoardContext; readonly template: TaskTemplate; readonly onClose: () => void }) {
  const command = useTaskCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const done = () => {
    onClose();
    snackbar({ text: t.taskBox.deletedToast });
  };
  const remove = () => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    return command.mutate(
      async (gateway, familyId) => {
        try {
          await gateway.deleteTemplate({ familyId, templateId: template.templateId });
        } catch (error) {
          // Somebody deleted it first: it is out of the box all the same.
          if (!(error instanceof TaskRefusedError && error.reason === 'gone')) throw error;
        }
      },
      { onSuccess: done, onError: () => snackbar({ text: t.common.network }) },
    );
  };
  return (
    <Dialog
      open
      dismissible={!command.isPending}
      title={t.taskBox.deleteTitle(template.title)}
      body={t.taskBox.deleteBody}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={command.isPending} onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" busy={command.isPending} onClick={remove}>
            {t.taskBox.delete}
          </Button>
        </>
      }
    />
  );
}

export function TaskBoxPage() {
  const context = useBoardContext();
  const templates = useTemplates(context.data?.isAdult ? context.data : null);
  const [opened, setOpened] = useState<TaskTemplate | null>(null);
  const [deleting, setDeleting] = useState<TaskTemplate | null>(null);
  const [adding, setAdding] = useState(false);

  // Only adults see the box (RN-TAR-MODELO-004).
  if (context.data && !context.data.isAdult) return <Navigate to="/tasks" replace />;

  const retry = () => void (context.data ? templates.refetch() : context.refetch());
  const empty = templates.data?.length === 0;
  const body = templates.data ? (
    empty ? (
      <EmptyState illustration={<Glyph d={ICON.box} />} title={t.taskBox.emptyTitle} body={t.taskBox.emptyBody} />
    ) : (
      <>
        <p className="tk-note">{t.taskBox.intro}</p>
        <ul className="mfp-list" aria-label={t.taskBox.title}>
          {templates.data.map((template) => (
            <li key={template.templateId} className="mfp-list-item tk-template">
              <Link to={fillPath(template)} className="tk-template__open">
                <ListItemContent
                  title={template.title}
                  meta={summary(template)}
                  leading={
                    <ListItemIcon>
                      <Glyph d={taskIcon(template.icon, template.type)} />
                    </ListItemIcon>
                  }
                />
              </Link>
              <IconButton label={t.taskBox.optionsOf(template.title)} onClick={() => setOpened(template)}>
                <Glyph d={ICON.more} />
              </IconButton>
            </li>
          ))}
        </ul>
      </>
    )
  ) : isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(templates)) ? (
    <EmptyState role="status" title={t.data.offlineAction} />
  ) : context.isLoadingError || templates.isLoadingError || (context.isSuccess && !context.isFetching && !context.data) ? (
    <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={retry}>{t.common.retry}</Button>} />
  ) : (
    <SkeletonList label={t.common.loading} chip={false} />
  );

  return (
    <Screen
      centered
      gap={4}
      overlays={
        opened ? (
          <Options
            template={opened}
            onDelete={() => {
              setOpened(null);
              setDeleting(opened);
            }}
            onClose={() => setOpened(null)}
          />
        ) : deleting && context.data ? (
          <DeleteTemplate context={context.data} template={deleting} onClose={() => setDeleting(null)} />
        ) : adding ? (
          <AddTask onClose={() => setAdding(false)} />
        ) : undefined
      }
      dock={
        empty ? (
          <ActionDock>
            <Button size="lg" onClick={() => setAdding(true)}>{t.tasks.addTask}</Button>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          title={t.taskBox.title}
          navigation={
            <Link to="/tasks" className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      {body}
    </Screen>
  );
}
