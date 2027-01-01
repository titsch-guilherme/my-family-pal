// Sheets of the task board (prototype QuadroTarefas, states acoes, acoesRotina, acoesUnica, acoesLivre, acoesPega,
// acoesPulada, acoesDia, dependenteAcoes and quemFez; RF-TAR-QUADRO-006 and -009, RF-TAR-CHORE-005).

import { Avatar, ListItem, ListItemIcon, Sheet } from '@mfp/ui';
import { useNavigate } from 'react-router';
import type { BoardContext, Occurrence } from '../../../domain/board.ts';
import { monthOf } from '../../../domain/habit.ts';
import { backText, clockTime, ruleText, shortDate } from './format.ts';
import { habitPath, useHabit } from './HabitPage.tsx';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { timerPath } from './TimerPage.tsx';
import { useTaskDetail, type Change } from './use-board.ts';
import { useTimer } from './use-timer.tsx';
import { nameOf, starsText, toneOf } from './view.ts';

interface SheetProps {
  readonly context: BoardContext;
  readonly occurrence: Occurrence;
  readonly onChange: (change: Change) => void;
  readonly onClose: () => void;
}

interface Option {
  readonly icon: string;
  readonly title: string;
  readonly hint?: string | null | undefined;
  readonly danger?: boolean;
  readonly onSelect: () => void;
}

export function TaskOptions({
  context,
  occurrence: o,
  date,
  today,
  onChange,
  onWhoDid,
  onEdit,
  onKeep,
  onDelete,
  onPassOn,
  onChangeDate,
  onClose,
}: SheetProps & { readonly date: string; readonly today: string; readonly onWhoDid: (occurrence: Occurrence) => void; readonly onEdit: () => void; readonly onKeep: () => void; readonly onDelete: () => void; readonly onPassOn: () => void; readonly onChangeDate: () => void }) {
  const { task, next } = useTaskDetail(context, o, today);
  const navigate = useNavigate();
  const { timer } = useTimer();
  // A dependent sees only their own (RN-TAR-HABITO-006).
  const habitOf = o.type === 'routine' && (context.isAdult || o.memberId === context.memberId) ? o.memberId : null;
  const streak = useHabit(context, o.seriesId, habitOf, monthOf(today), today).data?.streak;
  const { memberId: me, isAdult, members } = context;
  const mine = o.open && o.memberId === me;
  const done = o.state === 'done';
  const skipped = o.state === 'skipped';

  const rule = !mine && task ? ruleText(task, o.dayPart) : null;
  const hour = o.time ? clockTime(o.time) : null;
  const when = skipped
    ? [t.tasks.skippedThisTime]
    : o.state === 'pending' && o.date
      ? [t.tasks.pendingSince(shortDate(o.date)), hour]
      : rule && hour
        ? [t.tasks.ruleAt(rule, hour)]
        : [rule, hour];
  const facts = [
    o.type === 'routine' ? t.planner.routineKind : o.open ? (isAdult ? t.tasks.openChore : t.tasks.openTask) : t.planner.choreKind,
    mine ? t.tasks.yoursThisTime : nameOf(context, o.memberId),
    ...when,
    o.durationMinutes && t.tasks.minutes(o.durationMinutes),
    o.stars > 0 && starsText(o.stars),
  ].filter(Boolean);

  const change = (kind: Exclude<Change['kind'], 'credit'>) => () => {
    onClose();
    onChange({ kind, occurrence: o });
  };
  const earns = o.stars === 1 ? t.tasks.youEarnOne : t.tasks.youEarn(o.stars);
  const markHint = o.open && !mine ? (!isAdult && o.stars > 0 ? earns : t.tasks.countsForYou) : o.state === 'pending' && date === today ? t.tasks.countsToday : null;
  // The service refuses what the screen does not offer: a dependent only marks and takes (RN-TAR-QUADRO-013).
  const current = date === today && (o.state === 'todo' || o.state === 'pending');
  const timing = current && o.canChange;
  const toStart = timer?.occurrenceKey === o.occurrenceKey ? null : o.durationMinutes;
  const openTimer = () => void navigate(timerPath(o));
  // With everybody doing their own, there is nobody else to do it.
  const shared = task?.assignment.kind === 'members' && task.assignment.memberIds.length > 1;
  const options: ReadonlyArray<Option | false> = [
    o.canChange && !done && !skipped && { icon: ICON.check, title: t.timer.markDone, hint: markHint, onSelect: change('mark') },
    o.canChange && done && { icon: ICON.undo, title: t.tasks.unmark, onSelect: change('unmark') },
    timing && toStart !== null && { icon: ICON.timer, title: t.tasks.startTimer, hint: t.tasks.minutes(toStart), onSelect: openTimer },
    habitOf !== null && { icon: ICON.calendar, title: t.stars.history, hint: streak ? (streak === 1 ? t.tasks.streakOne : t.tasks.streak(streak)) : null, onSelect: () => void navigate(habitPath(o.seriesId, habitOf)) },
    done && o.open && !o.memberId && isAdult && o.canChange && members.length > 1 && {
      icon: ICON.swap,
      title: t.tasks.whoDid(o.title),
      onSelect: () => {
        onClose();
        onWhoDid(o);
      },
    },
    current && o.open && !o.memberId && { icon: ICON.hand, title: t.tasks.take, hint: t.tasks.reassignHint, onSelect: change('take') },
    current && o.open && (mine || (isAdult && o.memberId !== null)) && { icon: ICON.undo, title: t.tasks.giveBack, hint: t.tasks.giveBackHint, onSelect: change('giveBack') },
    // A task that does not repeat is not skipped: its date changes, or it is deleted (RN-TAR-QUADRO-014).
    current && isAdult && o.recurring && { icon: ICON.skip, title: t.tasks.skipOnce, hint: next && backText(next, today), onSelect: change('skip') },
    current && isAdult && o.type === 'chore' && !o.recurring && !o.open && { icon: ICON.calendar, title: t.tasks.changeDate, onSelect: onChangeDate },
    current && isAdult && o.type === 'chore' && !o.open && !shared && members.length > 1 && { icon: ICON.swap, title: t.tasks.reassign, hint: o.recurring ? t.tasks.reassignHint : null, onSelect: onPassOn },
    // One without a duration, or already counting, only opens it.
    timing && toStart === null && { icon: ICON.timer, title: t.tasks.openTimerAction, onSelect: openTimer },
    skipped && isAdult && date === today && { icon: ICON.undo, title: t.tasks.undoSkip, hint: t.tasks.undoSkipHint, onSelect: change('unskip') },
    isAdult && { icon: ICON.edit, title: t.common.edit, onSelect: onEdit },
    // One already done or over is for looking back: the prototype does not offer the box there.
    isAdult && !done && { icon: ICON.box, title: t.taskForm.saveToBox, onSelect: onKeep },
    isAdult && { icon: ICON.trash, title: t.common.delete, danger: true, onSelect: onDelete },
  ];

  return (
    <Sheet open title={o.title} onClose={onClose} closeLabel={t.common.close}>
      <p className="tk-note">{facts.join(' · ')}</p>
      {done && o.completion ? (
        <p className="tk-fact">
          <Glyph d={ICON.check} />
          <span>
            {t.tasks.doneBy(nameOf(context, o.completion.countsFor))}
            {o.completion.date === today ? <small>{t.tasks.markedBy(nameOf(context, o.completion.markedBy), clockTime(o.completion.completedAt))}</small> : null}
          </span>
        </p>
      ) : null}
      <ul className="mfp-list">
        {options.map((option) =>
          option ? (
            <li key={option.title}>
              <ListItem as="button" type="button" className={option.danger ? 'tk-danger' : undefined} leading={<ListItemIcon><Glyph d={option.icon} /></ListItemIcon>} title={option.title} meta={option.hint ?? undefined} onClick={option.onSelect} />
            </li>
          ) : null,
        )}
      </ul>
    </Sheet>
  );
}

/** Changes who did an open chore: the stars go to whoever did it (RF-TAR-CHORE-005 C02). */
export function WhoDid({ context, occurrence: o, onChange, onClose }: SheetProps) {
  const now = o.completion?.countsFor;
  return (
    <Sheet open title={t.tasks.whoDid(o.title)} onClose={onClose} closeLabel={t.common.close}>
      {o.stars > 0 ? <p className="tk-note">{o.stars === 1 ? t.tasks.starGoesTo : t.tasks.starsGoTo(o.stars)}</p> : null}
      <ul className="mfp-list">
        {context.members.map(({ memberId, displayName }) => (
          <li key={memberId}>
            <ListItem
              as="button"
              type="button"
              aria-pressed={memberId === now}
              leading={<Avatar name={displayName} tone={toneOf(context, memberId)} />}
              title={memberId === context.memberId ? `${displayName} ${t.common.youSuffix}` : displayName}
              trailing={memberId === now ? <span className="tk-who"><Glyph d={ICON.check} /></span> : undefined}
              onClick={() => {
                onClose();
                if (memberId !== now) onChange({ kind: 'credit', occurrence: o, completedBy: memberId });
              }}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
