// Widget of the Home panel over the `mfp-widget*` classes (05-design/design-system/componentes/3-aprovado/Widget/README.md):
// three fixed formats (rectangle, square, circle) and three states (empty, in progress, done). The whole widget is a link
// of the app's router, so `widgetClass` goes on that link; the pieces below fill it.

import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type WidgetFormat = 'rect' | 'square' | 'circle';

export interface WidgetLook {
  readonly format: WidgetFormat;
  /** Colour of the icon and of the ring. */
  readonly module?: 'alimentacao' | 'saude' | 'familia';
  readonly empty?: boolean;
  readonly done?: boolean;
  /** The streak has its own ring; `off` leaves the flame grey (today is not complete yet). */
  readonly streak?: 'on' | 'off';
}

export const widgetClass = ({ format, module, empty, done, streak }: WidgetLook): string =>
  cx('mfp-widget', `mfp-widget--${format}`, module && `mfp-widget--${module}`, streak && 'mfp-widget--streak', streak === 'off' && 'mfp-widget--off', empty && 'mfp-widget--empty', done && 'mfp-widget--done');

/** Progress of a ring, 0 to 1 (a circular widget is its own ring). */
export const widgetProgress = (value: number): CSSProperties => ({ '--mfp-widget-value': `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }) as CSSProperties;

/** Grid of the panel: 2, 4 or 6 columns by the width of its area, never by the window. */
export function WidgetGrid({ children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="mfp-widget-area" {...rest}>
      <div className="mfp-widget-grid">{children}</div>
    </div>
  );
}

/** A child of the grid that takes the whole row. */
export const widgetRowClass = 'mfp-widget-grid__full';

export interface WidgetHeadProps {
  readonly title: string;
  readonly icon?: ReactNode;
  /** With an id the title is the heading that names the widget's region. */
  readonly titleId?: string;
  /** At the right of the title ("Rascunho"). */
  readonly end?: ReactNode;
}

export function WidgetHead({ title, icon, titleId, end }: WidgetHeadProps) {
  return (
    <div className="mfp-widget__head">
      {icon ? (
        <span className="mfp-widget__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {titleId ? (
        <h2 className="mfp-widget__title" id={titleId}>
          {title}
        </h2>
      ) : (
        <p className="mfp-widget__title">{title}</p>
      )}
      {end ? <span style={{ marginLeft: 'auto' }}>{end}</span> : null}
    </div>
  );
}

const TICK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

/** Tick in the corner of a done widget; the state is also in its text. */
export const WidgetCheck = () => (
  <span className="mfp-widget__check" aria-hidden="true">
    {TICK}
  </span>
);

/** Blocks of the brand behind an empty widget. */
export const WidgetArt = () => (
  <svg className="mfp-widget__art" viewBox="0 0 48 48" aria-hidden="true">
    <rect className="a" x="6" y="6" width="17" height="21" rx="4.5" />
    <circle className="b" cx="33.5" cy="14.5" r="8.5" />
    <rect className="c" x="25" y="25" width="17" height="17" rx="4.5" />
    <rect className="n" x="6" y="29" width="17" height="13" rx="4.5" />
  </svg>
);

export interface WidgetMemberRingProps {
  /** 0 to 1. */
  readonly value: number;
  readonly color?: string;
  readonly done?: boolean;
  /** The member's avatar. */
  readonly children: ReactNode;
}

export function WidgetMemberRing({ value, color, done, children }: WidgetMemberRingProps) {
  return (
    <span className="mfp-widget__ring" style={{ ...widgetProgress(value), ...(color ? { '--_ring-color': color } : {}) } as CSSProperties}>
      {children}
      {done ? (
        <span className="mfp-widget-member__done" aria-hidden="true">
          {TICK}
        </span>
      ) : null}
    </span>
  );
}

/** The day is complete: shown once, `role="status"`; the entrance animation follows `prefers-reduced-motion`. */
export function WidgetCelebration({ title, children }: { readonly title: string; readonly children?: ReactNode }) {
  return (
    <section className={cx('mfp-widget-celebrate', widgetRowClass)} role="status">
      <svg className="mfp-widget-celebrate__art" viewBox="0 0 48 48" aria-hidden="true">
        <rect fill="var(--mfp-color-salvia-400)" x="6" y="6" width="17" height="21" rx="4.5" />
        <circle fill="var(--mfp-color-rose-300)" cx="33.5" cy="14.5" r="8.5" />
        <rect fill="var(--mfp-color-abeto-300)" x="25" y="25" width="17" height="17" rx="4.5" />
        <rect fill="var(--mfp-color-nogueira-300)" x="6" y="29" width="17" height="13" rx="4.5" />
      </svg>
      <div>
        <p className="mfp-widget-celebrate__title">{title}</p>
        {children ? <p className="mfp-widget-celebrate__body">{children}</p> : null}
      </div>
    </section>
  );
}
