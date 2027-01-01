// Creates and changes a task (prototype FormularioTarefa; RF-TAR-ROTINA-001 and -003, RF-TAR-CHORE-001 and -004 to
// -007, RF-TAR-QUADRO-007).

import { ActionDock, Banner, Button, Checkbox, Dialog, EmptyState, SkeletonList, isWaitingForNetwork, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { inReach, isDate, type BoardContext } from '../../../domain/board.ts';
import { changesOf, changesRepetition, choreOf, emptyForm, formOf, routineOf, TITLE_MAX, validate, type TaskForm } from '../../../domain/task-form.ts';
import type { TaskDetail, TaskUpdate } from '../../../domain/task.ts';
import { formOfTemplate, templateOf, type TaskTemplate } from '../../../domain/template.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { BOX_PATH } from './AddTask.tsx';
import { clockTime, listText, recurrenceText } from './format.ts';
import { FormShell } from './FormShell.tsx';
import { Glyph, ICON } from './icons.tsx';
import { MoreOptions, TitleAndIcon, WhoDoes, When } from './TaskFormFields.tsx';
import './tasks.css';
import { refusalText } from './refusal-text.ts';
import { t } from './texts.ts';
import { useBoardContext, useToday } from './use-board.ts';
import { DuplicateTemplate, keepTemplate, useTemplates, type IfExists } from './task-box.tsx';
import { useFocusOnError, useTaskCommand, useTaskToEdit } from './use-task-form.ts';
import { nameOf } from './view.ts';

/** Active tasks a family can have (the service refuses the next one). */
const MAX_TASKS = 500;

const boardAt = (date: string | null, today: string) => (isDate(date) && date !== today && inReach(date, today) ? `/tasks?${new URLSearchParams({ date })}` : '/tasks');
const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

type Scope = TaskUpdate['scope'];
type Step =
  | { readonly kind: 'leave' | 'scope' | 'repetition' | 'gone' | 'duplicate' }
  | { readonly kind: 'whom'; readonly scope: Scope }
  | { readonly kind: 'conflict'; readonly theirs: TaskDetail; readonly answer: Answer };
interface Answer {
  readonly scope: Scope;
  readonly memberScope?: 'one' | 'all';
}

interface FormProps {
  readonly context: BoardContext;
  readonly today: string;
  readonly initial: TaskForm;
  /** The task being changed; without it, a new one. */
  readonly task?: TaskDetail;
  /** Filled in from a template, so there is nothing to keep in the box again. */
  readonly fromTemplate?: boolean;
  readonly occurrenceKey: string | null;
  readonly read: () => Promise<TaskDetail>;
  readonly back: string;
}

function FormScreen({ context, today, initial, task: opened, fromTemplate = false, occurrenceKey, read, back }: FormProps) {
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const command = useTaskCommand(context);
  const [task, setTask] = useState(opened);
  const [before, setBefore] = useState(initial);
  const [form, setForm] = useState(initial);
  const [tried, setTried] = useState(0);
  const [offline, setOffline] = useState(false);
  const [step, setStep] = useState<Step | null>(null);
  const [keeping, setKeeping] = useState(false);
  /** Already in the box: trying the task again does not keep it twice. */
  const kept = useRef(false);
  const full = useRef(false);
  const snackbar = useSnackbar();
  const [failure, setFailure] = useState<string | null>(null);
  const root = useFocusOnError(tried);
  const errors = tried > 0 ? validate(form, task && before) : [];
  const dirty = form !== before && JSON.stringify(form) !== JSON.stringify(before);
  const title = task ? t.taskForm.edit : form.type === 'routine' ? t.taskForm.newRoutine : t.taskForm.newChore;

  const leave = (to = back) => void navigate(to, { replace: true });
  const refused = async (error: unknown, answer?: Answer) => {
    setStep(null);
    const reason = error instanceof TaskRefusedError ? error.reason : null;
    if (reason === 'templateExists') return setStep({ kind: 'duplicate' });
    if (reason === 'gone') return setStep({ kind: 'gone' });
    if (reason === 'changed' && answer) {
      try {
        return setStep({ kind: 'conflict', theirs: await read(), answer });
      } catch (again) {
        return refused(again);
      }
    }
    if (reason === 'marked') command.readAgain();
    return setFailure(refusalText(reason) ?? (reason === 'tooMany' ? t.taskForm.tooManyTasks(MAX_TASKS) : t.common.network));
  };
  // The template goes first, while the answer about an equal one can still come before the task exists. It is not
  // `saveAsTemplate` because the service does not know the local hour of a chore that does not repeat (DIV-1246).
  const create = (ifExists?: IfExists | 'dontKeep') => {
    command.mutate(
      async (gateway, familyId) => {
        if (keeping && !kept.current && ifExists !== 'dontKeep') {
          full.current = !(await keepTemplate(gateway, familyId, templateOf(form), ifExists));
          kept.current = true;
        }
        await (form.type === 'routine' ? gateway.createRoutine({ familyId, ...routineOf(form) }) : gateway.createChore({ familyId, ...choreOf(form, deviceZone()) }));
      },
      {
        onSuccess: () => {
          if (full.current) snackbar({ text: t.taskForm.boxFull });
          // One for a day to come shows on that day.
          leave(boardAt(form.date > today ? form.date : null, today));
        },
        onError: (error) => void refused(error),
      },
    );
  };
  const update = (answer: Answer, version = task?.version ?? 1) => {
    if (!task) return;
    setFailure(null);
    const { seriesId } = task;
    command.mutate(
      (gateway, familyId) =>
        gateway.updateTask({ familyId, seriesId, ...(occurrenceKey ? { occurrenceKey } : {}), ...answer, changes: changesOf(before, form, answer.scope, deviceZone()), today, expectedVersion: version }),
      { onSuccess: () => leave(), onError: (error) => void refused(error, answer) },
    );
  };

  const holder = task?.occurrence?.memberId ?? null;
  const sharedBy = task?.assignment.kind === 'members' && task.assignment.memberIds.length > 1 && holder ? task.assignment.memberIds : [];
  const askWhom = (scope: Scope) => {
    const samePeople = !('assignment' in changesOf(before, form, scope, deviceZone()));
    if (sharedBy.length > 0 && samePeople) setStep({ kind: 'whom', scope });
    else update({ scope });
  };
  const save = () => {
    setFailure(null);
    setOffline(!online);
    setTried((n) => n + 1);
    if (validate(form, task && before).length > 0 || !online || command.isPending) return;
    if (!task) return create();
    if (Object.keys(changesOf(before, form, 'thisAndFollowing', deviceZone())).length === 0) return leave();
    if (!task.recurrence) return askWhom('thisAndFollowing');
    if (changesRepetition(before, form)) return setStep({ kind: 'repetition' });
    // One already done or over does not change anymore: the change is for the next ones.
    const state = task.occurrence?.state;
    if (state === 'todo' || state === 'pending') return setStep({ kind: 'scope' });
    return askWhom('thisAndFollowing');
  };

  const fields = { context, today, form, editing: task !== undefined, errors, onChange: (changes: Partial<TaskForm>) => setForm((now) => ({ ...now, ...changes })) };
  const cancel = (
    <Button variant="text" disabled={command.isPending} onClick={() => setStep(null)}>
      {t.common.cancel}
    </Button>
  );
  const close = () => setStep(null);

  const dialog = (): ReactNode => {
    switch (step?.kind) {
      case 'leave':
        return (
          <Dialog
            open
            title={t.planner.leaveTitle}
            body={t.taskForm.leaveBody}
            onClose={close}
            actions={
              <>
                <Button variant="text" onClick={close}>
                  {t.planner.keepEditing}
                </Button>
                <Button variant="danger" onClick={() => leave()}>
                  {t.planner.leave}
                </Button>
              </>
            }
          />
        );
      case 'scope':
        return (
          <Dialog
            open
            className="tk-stacked"
            title={t.taskForm.scopeTitle}
            body={t.taskForm.scopeBody(before.title, task?.recurrence ? recurrenceText(task.recurrence, task.date) : '')}
            onClose={close}
            actions={
              <>
                <Button variant="secondary" onClick={() => askWhom('this')}>
                  {before.date === today ? t.tasks.deleteThis : t.tasks.onlyThis}
                </Button>
                <Button variant="secondary" onClick={() => askWhom('thisAndFollowing')}>
                  {t.tasks.deleteFollowing}
                </Button>
                {cancel}
              </>
            }
          />
        );
      case 'repetition':
        return (
          <Dialog
            open
            title={t.taskForm.changeRepeatTitle}
            body={t.taskForm.changeRepeatBody}
            onClose={close}
            actions={
              <>
                {cancel}
                <Button onClick={() => askWhom('thisAndFollowing')}>{t.taskForm.change}</Button>
              </>
            }
          />
        );
      case 'whom': {
        const others = sharedBy.filter((id) => id !== context.memberId);
        const mine = holder === context.memberId;
        const two = mine && sharedBy.length === 2;
        return (
          <Dialog
            open
            className="tk-stacked"
            title={t.taskForm.forWhomTitle}
            body={
              two && form.type === 'routine' ? t.taskForm.forWhomBody(before.title, nameOf(context, others[0] ?? null)) : t.taskForm.forWhomOther(before.title, listText(sharedBy.map((id) => nameOf(context, id))))
            }
            onClose={close}
            actions={
              <>
                <Button variant="secondary" disabled={command.isPending} onClick={() => update({ scope: step.scope, memberScope: 'one' })}>
                  {mine ? t.taskForm.onlyMe : t.taskForm.onlyFor(nameOf(context, holder))}
                </Button>
                <Button variant="secondary" disabled={command.isPending} onClick={() => update({ scope: step.scope, memberScope: 'all' })}>
                  {two ? t.taskForm.bothOfUs : mine ? t.taskForm.allOfUs : t.taskForm.forEveryone}
                </Button>
                {cancel}
              </>
            }
          />
        );
      }
      case 'duplicate':
        return <DuplicateTemplate title={form.title.trim()} busy={command.isPending} onChoose={create} onDontKeep={() => create('dontKeep')} onClose={close} />;
      case 'gone':
        return <Dialog open dismissible={false} title={t.taskForm.goneTitle} body={t.taskForm.goneBodyPlain(before.title)} onClose={() => leave()} actions={<Button onClick={() => leave()}>{t.taskForm.backToTasks}</Button>} />;
      case 'conflict': {
        const { theirs, answer } = step;
        const name = nameOf(context, theirs.updatedBy);
        const hour = theirs.occurrence?.time ?? theirs.time;
        return (
          <Dialog
            open
            title={t.taskForm.conflictTitle(name)}
            body={hour && formOf(theirs, today).time !== before.time ? t.taskForm.conflictTime(clockTime(hour)) : t.taskForm.conflictOther}
            onClose={close}
            actions={
              <>
                <Button
                  variant="text"
                  onClick={() => {
                    const next = formOf(theirs, today);
                    setTask(theirs);
                    setBefore(next);
                    setForm(next);
                    close();
                  }}
                >
                  {t.taskForm.seeTheirs(name)}
                </Button>
                <Button busy={command.isPending} onClick={() => update(answer, theirs.version)}>
                  {t.taskForm.saveMine}
                </Button>
              </>
            }
          />
        );
      }
      default:
        return null;
    }
  };

  return (
    <FormShell
      title={title}
      onBack={() => (dirty ? setStep({ kind: 'leave' }) : leave())}
      onSubmit={save}
      dock={
        <ActionDock>
          <Button type="submit" size="lg" form="task-form" busy={command.isPending}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="tk-form" ref={root}>
        {offline && !online ? (
          <Banner tone="danger" role="alert">
            {t.planner.offlineForm}
          </Banner>
        ) : null}
        {failure ? (
          <Banner tone="danger" role="alert">
            {failure}
          </Banner>
        ) : null}
        {fromTemplate ? (
          <Banner tone="info" icon={<span className="mfp-banner__icon"><Glyph d={ICON.box} /></span>}>
            {t.taskForm.fromTemplate}
          </Banner>
        ) : null}
        <TitleAndIcon {...fields} />
        <WhoDoes {...fields} />
        <When {...fields} />
        <MoreOptions key={task?.version} {...fields} />
        {task || fromTemplate ? null : (
          <Checkbox card label={t.taskForm.saveToBox} description={t.taskForm.saveToBoxHint} checked={keeping} onChange={(e) => setKeeping(e.target.checked)} />
        )}
      </div>
      {dialog()}
    </FormShell>
  );
}

/** `/tasks/new?type=`, `/tasks/new?template=`, `/tasks/:seriesId/edit?task=`. */
export function TaskFormPage() {
  const today = useToday();
  const navigate = useNavigate();
  const { seriesId } = useParams();
  const [params] = useSearchParams();
  const context = useBoardContext();
  const occurrenceKey = params.get('task');
  const { task, read } = useTaskToEdit(context.data, seriesId, occurrenceKey, today);
  const templateId = seriesId ? null : params.get('template');
  const templates = useTemplates(templateId && context.data?.isAdult ? context.data : null);
  // The one the form opened with: the box is read again meanwhile, and somebody may delete it (RN-TAR-MODELO-003).
  const [opened, setOpened] = useState<TaskTemplate | undefined>(undefined);
  const template = opened && opened.templateId === templateId ? opened : templates.data?.find((x) => x.templateId === templateId);
  if (template !== opened) setOpened(template);
  const back = templateId ? BOX_PATH : boardAt(params.get('date'), today);
  const goBack = () => void navigate(back, { replace: true });
  const type = (template?.type ?? params.get('type')) === 'routine' ? 'routine' : 'chore';

  if (context.data?.isAdult && (templateId ? template : !seriesId || task.data)) {
    const initial = task.data ? formOf(task.data, today) : template ? formOfTemplate(template, today) : { ...emptyForm(type, today, context.data.memberId), title: (params.get('title') ?? '').slice(0, TITLE_MAX) };
    return <FormScreen key={`${seriesId} ${type} ${templateId}`} context={context.data} today={today} initial={initial} {...(task.data ? { task: task.data } : {})} fromTemplate={template !== undefined} occurrenceKey={occurrenceKey} read={() => read()} back={back} />;
  }

  // A dependent has no way here from the board (RN-TAR-QUADRO-013).
  if (context.data && !context.data.isAdult) return <Navigate to={back} replace />;

  // Somebody deleted the template: the box shows the ones there are.
  if (templateId && templates.isSuccess && !templates.isFetching && !template) return <Navigate to={BOX_PATH} replace />;

  const reading = templateId ? templates : task;
  const retry = () => void (context.data ? reading.refetch() : context.refetch());
  const gone = task.error instanceof TaskRefusedError && task.error.reason === 'gone';
  const body =
    gone ? (
      <EmptyState role="alert" title={t.tasks.gone} actions={<Button onClick={goBack}>{t.taskForm.backToTasks}</Button>} />
    ) : isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(reading)) ? (
      <EmptyState role="status" title={t.data.offlineAction} />
    ) : context.isLoadingError || reading.isLoadingError || (context.isSuccess && !context.isFetching && !context.data) ? (
      <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={retry}>{t.common.retry}</Button>} />
    ) : (
      <SkeletonList label={t.common.loading} chip={false} />
    );
  return (
    <FormShell title={seriesId ? t.taskForm.edit : type === 'routine' ? t.taskForm.newRoutine : t.taskForm.newChore} onBack={goBack}>
      {body}
    </FormShell>
  );
}
