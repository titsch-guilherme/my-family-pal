// ViewCard: the answer of a query, with the shape the data has on the screens of the app, in the conversation with the
// assistant (05-design/design-system/componentes/3-aprovado/ViewCard/README.md).
// Every text and number comes from the caller; nothing here is hard-coded copy.

import { useId, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { Avatar, Badge, type AvatarTone } from './display.tsx';
import { StatGroup, type Stat } from './health.tsx';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type ViewCardKind = 'day-summary' | 'week-menu' | 'todays-workout' | 'exercise-guide' | 'workout-summary' | 'measure-trend';

const TROPHY = 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6';
const ICONS: Readonly<Record<ViewCardKind, string>> = {
  'day-summary': 'M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5',
  'week-menu': 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  'todays-workout': 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11',
  'exercise-guide': 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  'workout-summary': TROPHY,
  'measure-trend': 'M4 19h16M6 15l4-4 3 3 5-7',
};

function Glyph({ d }: { readonly d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export interface ViewCardAmount {
  readonly value: ReactNode;
  /** Only with a goal: the ring and the bar fill by the ratio, and the text says both. */
  readonly goal?: ReactNode;
  readonly ratio?: number | undefined;
}
export interface ViewCardMacro extends ViewCardAmount {
  readonly label: ReactNode;
  readonly tone: 'carbs' | 'protein' | 'fat';
}
export interface ViewCardRow {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly trailing?: ReactNode;
  /** Not logged or not done yet. */
  readonly muted?: boolean;
  /** Mark of a personal record ("Recorde"). */
  readonly record?: ReactNode;
}

export interface ViewCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly kind: ViewCardKind;
  /** What it is: "Resumo do dia". */
  readonly header: ReactNode;
  readonly title: ReactNode;
  readonly subtitle?: ReactNode;
  /** "Não sincronizado". */
  readonly badge?: ReactNode;
  /** Whose data it is, only when it is not the person's. */
  readonly target?: { readonly name: string; readonly tone?: AvatarTone };
  /** In place of the data when there is none. */
  readonly empty?: ReactNode;
  readonly energy?: ViewCardAmount | undefined;
  readonly macros?: readonly ViewCardMacro[];
  readonly stats?: readonly Stat[];
  readonly rows?: readonly ViewCardRow[];
  readonly tags?: readonly ReactNode[];
  readonly steps?: { readonly label: ReactNode; readonly items: readonly ReactNode[] } | undefined;
  /** Decorative line: the numbers are in `stats`. */
  readonly trend?: readonly number[];
  readonly actions?: ReactNode;
}

const MACRO_CLASS = { carbs: 'mfp-view-card__macro--carboidrato', protein: undefined, fat: 'mfp-view-card__macro--gordura' } as const;

/** Share of a circle or of a bar: over the goal, it is full. */
const share = (ratio = 0): number => Math.min(Math.max(ratio, 0), 1);

function Energy({ value, goal, ratio }: ViewCardAmount) {
  const text = (
    <p className="mfp-view-card__energy-text">
      <strong>{value}</strong>
      {goal ? <span>/ {goal}</span> : null}
    </p>
  );
  if (!goal) return text;
  return (
    <div className="mfp-view-card__energy" style={{ '--mfp-energy-value': share(ratio) } as CSSProperties}>
      <div className="mfp-view-card__ring" aria-hidden="true" />
      {text}
    </div>
  );
}

function Macros({ macros }: { readonly macros: readonly ViewCardMacro[] }) {
  return (
    <dl className="mfp-view-card__macros">
      {macros.map(({ label, value, goal, ratio, tone }) => (
        <div key={tone} className={cx('mfp-view-card__macro', MACRO_CLASS[tone])}>
          <dt>{label}</dt>
          <dd>
            {value} {goal ? <span>/ {goal}</span> : null}
          </dd>
          {goal ? (
            <div className="mfp-view-card__bar" aria-hidden="true">
              <span style={{ '--mfp-macro-value': `${Math.round(share(ratio) * 100)}%` } as CSSProperties} />
            </div>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

function Rows({ rows, numbered }: { readonly rows: readonly ViewCardRow[]; readonly numbered: boolean }) {
  const List = numbered ? 'ol' : 'ul';
  return (
    <List className={cx('mfp-view-card__rows', numbered && 'mfp-view-card__rows--numbered')}>
      {rows.map(({ title, detail, trailing, muted, record }, index) => (
        <li key={index} className={cx('mfp-view-card__row', muted && 'mfp-view-card__row--pending')}>
          <span className="mfp-view-card__row-text">
            <span className="mfp-view-card__row-title">{title}</span>
            {detail ? <span className="mfp-view-card__row-detail">{detail}</span> : null}
          </span>
          {trailing ? <span className="mfp-view-card__row-trailing">{trailing}</span> : null}
          {record ? (
            <span className="mfp-badge mfp-badge--module-saude">
              <svg className="mfp-badge__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={TROPHY} />
              </svg>
              {record}
            </span>
          ) : null}
        </li>
      ))}
    </List>
  );
}

/** Drawing area of the line: the box of the svg has 6 above it, for the last point not to be cut. */
const WIDTH = 300;
const HEIGHT = 82;
const TOP = 6;
const LOWEST = 64;
const RISE = 56;

function Trend({ values }: { readonly values: readonly number[] }) {
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((value, index) => [(index * WIDTH) / (values.length - 1), LOWEST - ((value - low) / range) * RISE] as const);
  const [x = 0, y = 0] = points.at(-1) ?? [];
  return (
    <div className="mfp-view-card__spark" aria-hidden="true">
      <svg viewBox={`0 ${-TOP} ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
        <polyline points={points.map(([left, top]) => `${left.toFixed(1)},${top.toFixed(1)}`).join(' ')} />
      </svg>
      <span className="mfp-view-card__spark-dot" style={{ left: `${(x / WIDTH) * 100}%`, top: `${((y + TOP) / HEIGHT) * 100}%` }} />
    </div>
  );
}

export function ViewCard({ kind, header, title, subtitle, badge, target, empty, energy, macros, stats, rows, tags, steps, trend, actions, className, ...rest }: ViewCardProps) {
  const titleId = useId();
  return (
    <section className={cx('mfp-view-card', `mfp-view-card--${kind}`, className)} aria-labelledby={titleId} {...rest}>
      <p className="mfp-view-card__header">
        <Glyph d={ICONS[kind]} />
        {header}
        {badge ? <Badge tone="warning">{badge}</Badge> : null}
      </p>
      <div>
        <h3 className="mfp-view-card__title" id={titleId}>
          {title}
        </h3>
        {subtitle ? <p className="mfp-view-card__subtitle">{subtitle}</p> : null}
      </div>
      {target ? (
        <p className="mfp-view-card__target">
          <Avatar name={target.name} {...(target.tone ? { tone: target.tone } : {})} />
          <span>{target.name}</span>
        </p>
      ) : null}
      {empty ? (
        <p className="mfp-view-card__empty">{empty}</p>
      ) : (
        <>
          {energy ? <Energy {...energy} /> : null}
          {macros?.length ? <Macros macros={macros} /> : null}
          {stats?.length ? <StatGroup stats={stats} /> : null}
          {rows?.length ? <Rows rows={rows} numbered={kind === 'todays-workout'} /> : null}
          {tags?.length ? (
            <p className="mfp-view-card__tags">
              {tags.map((tag, index) => (
                <Badge key={index}>{tag}</Badge>
              ))}
            </p>
          ) : null}
          {steps?.items.length ? (
            <>
              <p className="mfp-view-card__label">{steps.label}</p>
              <ol className="mfp-view-card__steps">
                {steps.items.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </>
          ) : null}
          {trend && trend.length > 1 ? <Trend values={trend} /> : null}
        </>
      )}
      {actions ? <div className="mfp-view-card__actions">{actions}</div> : null}
    </section>
  );
}
