// Components of the tasks screens (module 08) over the `mfp-*` classes of mfp-components.css: TaskItem
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in 11-especificacoes/00-design-system/<Name>/web-app.md).
// Texts always come from the caller (catalog); nothing here is hard-coded copy.

import type { ReactNode } from 'react';
import type { AvatarTone } from './display.tsx';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

function Mark({ d, filled }: { readonly d: string; readonly filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export type TaskItemState = 'todo' | 'done' | 'skipped';

export interface TaskItemProps {
  readonly title: string;
  readonly state?: TaskItemState;
  /** Decorative icon, in the member's tone. */
  readonly icon?: ReactNode;
  /** Same tone as the member's avatar; an open task has none. */
  readonly tone?: AvatarTone | undefined;
  /**
   * Name of the circle: what it does ("Marcar Levar o lixo como feita") or, without `onToggle`, why it does nothing.
   * Without a name and without `onToggle` the circle is only drawn.
   */
  readonly checkLabel?: string | undefined;
  /** One tap on the circle marks or unmarks it. Without it the circle has no action (a day still to come). */
  readonly onToggle?: (() => void) | undefined;
  /** Opens the options of the task. */
  readonly onOpen?: (() => void) | undefined;
  /** Short facts under the title, in order; empty ones are left out. */
  readonly meta?: ReadonlyArray<ReactNode>;
  readonly stars?: { readonly count: number; readonly word: string } | undefined;
  /** Facts that come after the stars. */
  readonly note?: ReactNode;
  readonly trailing?: ReactNode;
}

/** An occurrence of a task (`li`, inside a `ul`): the circle marks it, the text opens its options. */
export function TaskItem({ title, state = 'todo', icon, tone, checkLabel, onToggle, onOpen, meta = [], stars, note, trailing }: TaskItemProps) {
  const facts = meta.filter(Boolean);
  const circle = (
    <span className="mfp-task-item__circle">{state === 'done' ? <Mark d="M5 12.5l4.5 4.5L19 7" /> : state === 'skipped' ? <Mark d="M5 12h14" /> : null}</span>
  );
  const text = (
    <>
      <span className="mfp-task-item__title">{title}</span>
      {facts.length > 0 || stars || note ? (
        <span className="mfp-task-item__meta">
          {facts.map((fact, index) => (
            <span key={index}>{fact}</span>
          ))}
          {stars ? (
            <span className="mfp-task-item__stars">
              <Mark d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" filled />
              {stars.count}
              <span className="mfp-visually-hidden"> {stars.word}</span>
            </span>
          ) : null}
          {note ? <span>{note}</span> : null}
        </span>
      ) : null}
    </>
  );
  return (
    <li className={cx('mfp-task-item', tone && `mfp-task-item--tone-${tone}`, state !== 'todo' && `mfp-task-item--${state}`)}>
      {onToggle ? (
        <button type="button" className="mfp-task-item__check" role="checkbox" aria-checked={state === 'done'} aria-label={checkLabel} onClick={onToggle}>
          {circle}
        </button>
      ) : (
        <span className="mfp-task-item__check" {...(checkLabel ? { role: 'img', 'aria-disabled': true, 'aria-label': checkLabel } : { 'aria-hidden': true })}>
          {circle}
        </span>
      )}
      {icon ? (
        <span className="mfp-task-item__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {onOpen ? (
        <button type="button" className="mfp-task-item__text" onClick={onOpen}>
          {text}
        </button>
      ) : (
        <span className="mfp-task-item__text">{text}</span>
      )}
      {trailing ? <span className="mfp-task-item__trailing">{trailing}</span> : null}
    </li>
  );
}
