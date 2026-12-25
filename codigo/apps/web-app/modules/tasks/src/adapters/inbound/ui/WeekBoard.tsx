// The week of the board (prototype QuadroTarefas, state semana; RF-TAR-QUADRO-002 C04): one member at a time on the
// phone and the tablet, everybody in a table on wide screens.

import { Avatar, useWindowSizeClass } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import type { BoardContext, BoardDay, Occurrence } from '../../../domain/board.ts';
import { dayHeading, dayNumber, shortWeekday } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { nameOf, toneOf } from './view.ts';
import { WhoseTasks } from './WhoseTasks.tsx';

function MiniTasks({ occurrences }: { readonly occurrences: ReadonlyArray<Occurrence> }) {
  if (occurrences.length === 0) return null;
  return (
    <ul className="tk-mini">
      {occurrences.map((o) => (
        <li key={o.occurrenceKey} className={o.state === 'done' || o.state === 'skipped' ? 'tk-mini--over' : undefined}>
          {o.state === 'done' ? <Glyph d={ICON.check} /> : <span className="tk-mini__todo" aria-hidden="true" />}
          <span>
            {o.title}
            {o.state === 'done' ? <span className="mfp-visually-hidden"> {t.tasks.doneMark}</span> : null}
            {o.state === 'skipped' ? ` · ${t.tasks.skippedMark}` : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

const groupOf = (day: BoardDay, memberId: string) => day.members.find((m) => m.memberId === memberId);

interface WeekProps {
  readonly context: BoardContext;
  readonly days: ReadonlyArray<BoardDay>;
  readonly today: string;
  readonly filterChip: ReactNode;
}

export function WeekBoard({ context, days, today, filterChip }: WeekProps) {
  const size = useWindowSizeClass();
  const [chosen, setMember] = useState(context.memberId);
  const memberIds = days[0]?.members.map((m) => m.memberId) ?? [];
  const wide = size !== 'compact' && size !== 'medium';

  if (wide) {
    return (
      <>
        {filterChip}
        <table className="tk-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="mfp-visually-hidden">{t.planner.members}</span>
              </th>
              {days.map(({ date }) => (
                <th key={date} scope="col" className={date === today ? 'is-today' : undefined} aria-current={date === today ? 'date' : undefined}>
                  {shortWeekday(date)}
                  <strong>{dayNumber(date)}</strong>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {memberIds.map((memberId) => (
              <tr key={memberId}>
                <th scope="row">
                  <span className="tk-whead">
                    <Avatar size="sm" name={nameOf(context, memberId)} tone={toneOf(context, memberId)} />
                    {nameOf(context, memberId)}
                  </span>
                </th>
                {days.map((day) => (
                  <td key={day.date} className={day.date === today ? 'is-today' : undefined}>
                    <MiniTasks occurrences={groupOf(day, memberId)?.occurrences ?? []} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );
  }

  const member = memberIds.includes(chosen) ? chosen : memberIds[0];
  if (!member) return filterChip;
  return (
    <>
      {memberIds.length > 1 ? <WhoseTasks context={context} memberIds={memberIds} member={member} onMember={(id) => setMember(id ?? context.memberId)} everybody={false} /> : null}
      {filterChip}
      <div className="tk-week">
        {days.map((day) => {
          const group = groupOf(day, member);
          return (
            <section key={day.date} className={`tk-day${day.date === today ? ' tk-day--today' : ''}`} aria-current={day.date === today ? 'date' : undefined} aria-label={dayHeading(day.date)}>
              <h2 className="tk-day__head">
                {dayHeading(day.date)}
                {group && group.progress.total > 0 ? <span>{t.tasks.progress(group.progress.done, group.progress.total)}</span> : null}
              </h2>
              <MiniTasks occurrences={group?.occurrences ?? []} />
            </section>
          );
        })}
      </div>
    </>
  );
}
