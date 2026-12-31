// Components of the health screens (module 03) over the `mfp-*` classes of mfp-components.css:
// Chip, SegmentedControl, MuscleMap/MuscleLegend, ProgressChart, RestTimer, SetTable/SetRow, StatGroup, StepProgress
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in 11-especificacoes/00-design-system/<Name>/web-app.md).
// Texts always come from the caller (catalog); nothing here is hard-coded copy.

import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type FocusEvent, type FormEvent, type HTMLAttributes, type ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const CHECK = 'M5 12.5l4.5 4.5L19 7';
const CROSS = 'M7 7l10 10M17 7 7 17';
const STAR = 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z';
const PLUS = 'M12 5v14M5 12h14';
const MINUS = 'M5 12h14';
const PAUSE = 'M9 5v14M15 5v14';
const PLAY = 'M8 5l11 7-11 7z';
const CANCEL = 'M6 6l12 12M18 6 6 18';

function Glyph({ d, className, width = 2 }: { readonly d: string; readonly className?: string; readonly width?: number }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/* ----------------------------------------------------------------------------------------------- Chip */

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'role'> {
  /**
   * `filter`: multiple choice (`aria-pressed`, check mark when selected); `radio`: single choice inside a
   * `role="radiogroup"` (`aria-checked`); `action`: a plain button that opens something (no selection).
   */
  readonly mode?: 'filter' | 'radio' | 'action';
  readonly selected?: boolean;
  /** Optional leading icon (`mfp-chip__icon`). */
  readonly icon?: ReactNode;
  readonly suggestion?: boolean;
  /**
   * A choice already made, shown outside the panel it was made in: the whole chip is a button that takes it away, so the
   * caller names that in `aria-label` ("Tirar o filtro Costas"). `mode` and `selected` do not apply.
   */
  readonly removable?: boolean;
  readonly onRemove?: () => void;
}

export function Chip({ mode = 'filter', selected = false, icon, suggestion, removable, onRemove, className, children, type, ...rest }: ChipProps) {
  if (removable) {
    return (
      <button type={type ?? 'button'} className={cx('mfp-chip', 'mfp-chip--removable', className)} onClick={onRemove} {...rest}>
        {children}
        <span className="mfp-chip__remove" aria-hidden="true">
          <Glyph d={CROSS} width={2.5} />
        </span>
      </button>
    );
  }
  const state = mode === 'filter' ? { 'aria-pressed': selected } : mode === 'radio' ? { role: 'radio', 'aria-checked': selected } : {};
  return (
    <button type={type ?? 'button'} className={cx('mfp-chip', suggestion && 'mfp-chip--suggestion', className)} {...state} {...rest}>
      {mode === 'action' ? null : <Glyph d={CHECK} className="mfp-chip__check" width={2.5} />}
      {icon ? <span className="mfp-chip__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}

/** Wraps chips in a labelled group (`role="group"`, or `radiogroup` for single choice). */
export function ChipGroup({ label, single, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { readonly label: string; readonly single?: boolean }) {
  return (
    <div role={single ? 'radiogroup' : 'group'} aria-label={label} className={className} {...rest}>
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------------------------- SegmentedControl */

export interface SegmentedItem<T extends string = string> {
  readonly id: T;
  readonly label: ReactNode;
  readonly disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  readonly label: string;
  readonly items: ReadonlyArray<SegmentedItem<T>>;
  readonly value: T;
  readonly onChange?: (id: T) => void;
  /** `tabs` (tablist + aria-selected, switches a panel), `radio` (radiogroup + aria-checked), `pressed` (group + aria-pressed). */
  readonly mode?: 'tabs' | 'radio' | 'pressed';
  readonly inline?: boolean;
  readonly className?: string;
}

export function SegmentedControl<T extends string = string>({ label, items, value, onChange, mode = 'tabs', inline, className }: SegmentedControlProps<T>) {
  const track = useRef<HTMLDivElement>(null);
  // Where the options do not fit, the track scrolls: the current one is in view (RNF-USAB-005). Only as much as it takes,
  // with the 4 px of the track around it.
  useLayoutEffect(() => {
    const el = track.current;
    const item = el?.querySelector('[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"]');
    if (!el || !item) return;
    const [box, at] = [el.getBoundingClientRect(), item.getBoundingClientRect()];
    const [before, after] = [at.left - box.left - 4, at.right - box.right + 4];
    if (after > 0) el.scrollLeft += after;
    else if (before < 0) el.scrollLeft += before;
  }, [value]);
  const role = mode === 'tabs' ? 'tablist' : mode === 'radio' ? 'radiogroup' : 'group';
  return (
    <div ref={track} className={cx('mfp-segmented', inline && 'mfp-segmented--inline', className)} role={role} aria-label={label}>
      {items.map((item) => {
        const on = item.id === value;
        const state = mode === 'tabs' ? { role: 'tab', 'aria-selected': on } : mode === 'radio' ? { role: 'radio', 'aria-checked': on } : { 'aria-pressed': on };
        return (
          <button key={item.id} type="button" className="mfp-segmented__item" disabled={item.disabled} {...state} onClick={() => onChange?.(item.id)}>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------------------- MuscleMap, Legend */

export type Muscle =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'lower_back' | 'glutes' | 'quadriceps' | 'hamstrings' | 'calves' | 'full_body' | 'cardio';

export interface MuscleMapProps {
  readonly primary: ReadonlyArray<Muscle>;
  readonly secondary?: ReadonlyArray<Muscle>;
  /** Captions under each figure (e.g. "Frente", "Costas"). */
  readonly frontCaption: string;
  readonly backCaption: string;
  /** Accessible names of each figure (what is highlighted on it). */
  readonly frontLabel: string;
  readonly backLabel: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function MuscleMap({ primary, secondary = [], frontCaption, backCaption, frontLabel, backLabel, className, style }: MuscleMapProps) {
  const all = primary.includes('full_body');
  const cls = (...m: Muscle[]) =>
    all || m.some((x) => primary.includes(x)) ? 'mm-part mm-part--primary' : m.some((x) => secondary.includes(x)) ? 'mm-part mm-part--secondary' : 'mm-part';
  const body = (
    <>
      <circle className="mm-body" cx="60" cy="20" r="13" />
      <rect className="mm-body" x="53" y="31" width="14" height="10" rx="3" />
      <path className="mm-body" d="M30 42 Q60 34 90 42 L92 70 L86 128 L34 128 L28 70 Z" />
      <rect className="mm-body" x="13" y="44" width="17" height="94" rx="8" />
      <rect className="mm-body" x="90" y="44" width="17" height="94" rx="8" />
      <rect className="mm-body" x="35" y="124" width="24" height="126" rx="10" />
      <rect className="mm-body" x="61" y="124" width="24" height="126" rx="10" />
    </>
  );
  return (
    <div className={cx('mfp-muscle-map', className)} style={style}>
      <figure>
        <svg viewBox="0 0 120 256" role="img" aria-label={frontLabel}>
          {body}
          <ellipse className={cls('shoulders')} cx="31" cy="50" rx="10" ry="9" />
          <ellipse className={cls('shoulders')} cx="89" cy="50" rx="10" ry="9" />
          <rect className={cls('chest')} x="37" y="47" width="22" height="22" rx="7" />
          <rect className={cls('chest')} x="61" y="47" width="22" height="22" rx="7" />
          <rect className={cls('biceps')} x="15" y="62" width="13" height="32" rx="6" />
          <rect className={cls('biceps')} x="92" y="62" width="13" height="32" rx="6" />
          <rect className={cls('forearms')} x="15" y="98" width="13" height="36" rx="6" />
          <rect className={cls('forearms')} x="92" y="98" width="13" height="36" rx="6" />
          <rect className={cls('abs')} x="46" y="73" width="28" height="48" rx="7" />
          <rect className={cls('quadriceps')} x="37" y="134" width="20" height="58" rx="9" />
          <rect className={cls('quadriceps')} x="63" y="134" width="20" height="58" rx="9" />
          <rect className={cls('calves')} x="39" y="198" width="16" height="44" rx="7" />
          <rect className={cls('calves')} x="65" y="198" width="16" height="44" rx="7" />
        </svg>
        <figcaption>{frontCaption}</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 120 256" role="img" aria-label={backLabel}>
          {body}
          <ellipse className={cls('shoulders')} cx="31" cy="50" rx="10" ry="9" />
          <ellipse className={cls('shoulders')} cx="89" cy="50" rx="10" ry="9" />
          <path className={cls('back')} d="M42 45 L78 45 L72 68 L48 68 Z" />
          <path className={cls('back')} d="M38 56 L50 72 L52 104 L41 98 Z" />
          <path className={cls('back')} d="M82 56 L70 72 L68 104 L79 98 Z" />
          <rect className={cls('triceps')} x="15" y="60" width="13" height="34" rx="6" />
          <rect className={cls('triceps')} x="92" y="60" width="13" height="34" rx="6" />
          <rect className={cls('forearms')} x="15" y="98" width="13" height="36" rx="6" />
          <rect className={cls('forearms')} x="92" y="98" width="13" height="36" rx="6" />
          <rect className={cls('lower_back')} x="51" y="102" width="18" height="20" rx="5" />
          <rect className={cls('glutes')} x="37" y="126" width="22" height="24" rx="10" />
          <rect className={cls('glutes')} x="61" y="126" width="22" height="24" rx="10" />
          <rect className={cls('hamstrings')} x="38" y="154" width="19" height="42" rx="8" />
          <rect className={cls('hamstrings')} x="63" y="154" width="19" height="42" rx="8" />
          <rect className={cls('calves')} x="39" y="200" width="16" height="42" rx="8" />
          <rect className={cls('calves')} x="65" y="200" width="16" height="42" rx="8" />
        </svg>
        <figcaption>{backCaption}</figcaption>
      </figure>
    </div>
  );
}

export function MuscleLegend({ primary, secondary, className }: { readonly primary?: ReactNode; readonly secondary?: ReactNode; readonly className?: string }) {
  return (
    <ul className={cx('mfp-muscle-legend', className)}>
      {primary ? (
        <li>
          <i />
          {primary}
        </li>
      ) : null}
      {secondary ? (
        <li>
          <i className="is-secondary" />
          {secondary}
        </li>
      ) : null}
    </ul>
  );
}

/* --------------------------------------------------------------------------------------- ProgressChart */

export interface ChartPoint {
  readonly value: number;
  /** Short date shown in the tooltip and the point's label ("8 dez"). */
  readonly label: string;
  /** Value with the unit ("81,4 kg"). */
  readonly valueText: string;
}

export interface ProgressChartProps {
  readonly title: ReactNode;
  readonly period?: ReactNode;
  readonly points: ReadonlyArray<ChartPoint>;
  /** Horizontal place of each point, 0–1 (e.g. by date); evenly spaced when absent. */
  readonly positions?: ReadonlyArray<number>;
  /** Axis domain [min, max] and its tick labels from top to bottom (same count as grid lines). */
  readonly domain: readonly [number, number];
  readonly yTicks: ReadonlyArray<string>;
  readonly xTicks: ReadonlyArray<string>;
  readonly target?: { readonly value: number; readonly label: string } | undefined;
  /** Accessible summary of the plot. */
  readonly summary: string;
  /** Index of the point in focus (crosshair and tooltip). */
  readonly focused?: number | null;
  readonly onFocusPoint?: (index: number | null) => void;
  /** Shown instead of a line when there is a single point. */
  readonly singleHint?: ReactNode;
  readonly className?: string;
}

const pct = (n: number) => n.toFixed(2);

export function ProgressChart({ title, period, points, positions, domain, yTicks, xTicks, target, summary, focused, onFocusPoint, singleHint, className }: ProgressChartProps) {
  const [min, max] = domain;
  const y = (v: number) => 4 + ((max - v) / (max - min || 1)) * 92;
  const x = (i: number) => (points.length <= 1 ? 50 : 2 + (positions?.[i] ?? i / (points.length - 1)) * 94);
  const grid = yTicks.map((_, i) => 4 + (yTicks.length <= 1 ? 0 : (i * 92) / (yTicks.length - 1)));
  const f = focused ?? null;
  const fp = f !== null ? points[f] : undefined;
  return (
    <figure className={cx('mfp-progress-chart', className)}>
      <div className="mfp-progress-chart__head">
        <figcaption className="mfp-progress-chart__title">{title}</figcaption>
        {period ? <span className="mfp-text-caption mfp-text-secondary">{period}</span> : null}
      </div>
      <div className="mfp-progress-chart__frame">
        <div className="mfp-progress-chart__y" aria-hidden="true">
          {yTicks.map((tick, i) => (
            <span key={`${tick}-${i}`}>{tick}</span>
          ))}
        </div>
        <div className="mfp-progress-chart__plot" role="group" aria-label={summary}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {grid.map((g) => (
              <line key={g} className="mfp-progress-chart__grid" x1="0" x2="100" y1={pct(g)} y2={pct(g)} vectorEffect="non-scaling-stroke" />
            ))}
            {target ? <line className="mfp-progress-chart__target" x1="0" x2="100" y1={pct(y(target.value))} y2={pct(y(target.value))} vectorEffect="non-scaling-stroke" /> : null}
            {fp && f !== null ? <line className="mfp-progress-chart__crosshair" x1={pct(x(f))} x2={pct(x(f))} y1="0" y2="100" vectorEffect="non-scaling-stroke" /> : null}
            {points.length > 1 ? (
              <polyline className="mfp-progress-chart__line" points={points.map((p, i) => `${pct(x(i))},${pct(y(p.value))}`).join(' ')} vectorEffect="non-scaling-stroke" />
            ) : null}
          </svg>
          {target ? (
            <span className="mfp-progress-chart__target-label" style={{ top: `${pct(y(target.value))}%` }}>
              {target.label}
            </span>
          ) : null}
          {points.map((p, i) => (
            <span
              key={`p${i}`}
              className={cx('mfp-progress-chart__point', i === points.length - 1 && 'mfp-progress-chart__point--last')}
              style={{ left: `${pct(x(i))}%`, top: `${pct(y(p.value))}%` }}
            />
          ))}
          {points.map((p, i) => (
            <button
              key={`h${i}`}
              type="button"
              className="mfp-progress-chart__hit"
              style={{ left: `${pct(x(i))}%`, top: `${pct(y(p.value))}%` }}
              aria-label={`${p.label}: ${p.valueText}`}
              onClick={() => onFocusPoint?.(f === i ? null : i)}
            />
          ))}
          {fp && f !== null ? (
            <div className="mfp-progress-chart__tooltip" role="status" style={{ left: `${pct(x(f))}%`, top: `${pct(y(fp.value))}%` }}>
              <strong>{fp.valueText}</strong>
              {fp.label}
            </div>
          ) : null}
        </div>
        <span />
        <div className="mfp-progress-chart__x" aria-hidden="true">
          {xTicks.map((tick, i) => (
            <span key={`${tick}-${i}`}>{tick}</span>
          ))}
        </div>
      </div>
      {points.length === 1 && singleHint ? <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: '8px 0 0' }}>{singleHint}</p> : null}
    </figure>
  );
}

/** The same series as a table (date and value), the chart's accessible alternative. */
export function ProgressTable({ dateLabel, valueLabel, rows }: { readonly dateLabel: string; readonly valueLabel: string; readonly rows: ReadonlyArray<{ readonly date: string; readonly value: string }> }) {
  return (
    <table className="mfp-progress-chart__table">
      <thead>
        <tr>
          <th scope="col">{dateLabel}</th>
          <th scope="col">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={`${r.date}-${i}`}>
            <td>{r.date}</td>
            <td>{r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ------------------------------------------------------------------------------------------- RestTimer */

export interface RestTimerProps {
  /** Label over the time ("Descanso" / "Descanso acabou"). */
  readonly label: string;
  readonly remainingSeconds: number;
  readonly totalSeconds: number;
  /** What comes next ("Depois: série 2 · 14 kg × 12"). */
  readonly next?: ReactNode;
  readonly done?: boolean;
  /** Accessible name of the running timer ("Descanso: faltam 58 segundos"). */
  readonly ariaLabel?: string;
  readonly minusLabel?: string;
  readonly plusLabel?: string;
  readonly minusText?: string;
  readonly plusText?: string;
  readonly onAdjust?: (deltaSeconds: number) => void;
  /** Standing still: the time is dimmed and the action is "Retomar" (`label` and `ariaLabel` say it is paused). */
  readonly paused?: boolean;
  /** Text of the action that stops or resumes the count ("Pausar", "Retomar"); no action without it. */
  readonly pauseText?: string | undefined;
  readonly onTogglePause?: () => void;
  /** "Usar 1:15 sempre", offered after ±15 s. */
  readonly keepText?: string | undefined;
  readonly onKeep?: () => void;
  /** One line with the time and "Pular", while the on-screen keyboard is open (RN-APP-TELA-003). The count goes on. */
  readonly compact?: boolean;
  readonly skipText?: string;
  readonly skipLabel?: string;
  readonly onSkip?: () => void;
  /** The screen says the end aloud in a live region of its own, there since before it: this one stays quiet. */
  readonly announced?: boolean;
}

export const formatClock = (seconds: number): string => {
  const s = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function RestTimer({ label, remainingSeconds, totalSeconds, next, done, ariaLabel, minusLabel, plusLabel, minusText, plusText, onAdjust, paused, pauseText, onTogglePause, keepText, onKeep, compact, skipText, skipLabel, onSkip, announced }: RestTimerProps) {
  const center = (
    <div className="mfp-rest-timer__center">
      <p className="mfp-rest-timer__label">{label}</p>
      <p className="mfp-rest-timer__time">{formatClock(done ? 0 : remainingSeconds)}</p>
      {next && !compact ? <p className="mfp-rest-timer__next">{next}</p> : null}
    </div>
  );
  if (done) {
    return (
      <section className={compact ? 'mfp-rest-timer mfp-rest-timer--done mfp-rest-timer--compact' : 'mfp-rest-timer mfp-rest-timer--done'} tabIndex={-1} {...(announced ? {} : { role: 'status', 'aria-live': 'assertive' as const })}>
        {compact ? null : <span />}
        {center}
        {compact ? null : <span />}
      </section>
    );
  }
  if (compact) {
    return (
      <section className={cx('mfp-rest-timer mfp-rest-timer--compact', paused && 'mfp-rest-timer--paused')} role="timer" aria-live="off" aria-label={ariaLabel}>
        {center}
        {onSkip ? (
          <button type="button" className="mfp-rest-timer__adjust" aria-label={skipLabel} onClick={onSkip}>
            {skipText}
          </button>
        ) : null}
      </section>
    );
  }
  const fraction = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  return (
    <section className={cx('mfp-rest-timer', paused && 'mfp-rest-timer--paused')} role="timer" aria-live="off" aria-label={ariaLabel} style={{ ['--mfp-rest-value' as string]: fraction.toFixed(2) }}>
      <button type="button" className="mfp-rest-timer__adjust" aria-label={minusLabel} onClick={() => onAdjust?.(-15)}>
        {minusText}
      </button>
      {center}
      <button type="button" className="mfp-rest-timer__adjust" aria-label={plusLabel} onClick={() => onAdjust?.(15)}>
        {plusText}
      </button>
      <div className="mfp-rest-timer__track" aria-hidden="true">
        <div className="mfp-rest-timer__fill" />
      </div>
      {pauseText || keepText ? (
        <div className="mfp-rest-timer__actions">
          {pauseText ? (
            <button type="button" className="mfp-rest-timer__action" onClick={onTogglePause}>
              <Glyph d={paused ? PLAY : PAUSE} />
              {pauseText}
            </button>
          ) : null}
          {keepText ? (
            <button type="button" className="mfp-rest-timer__action" onClick={onKeep}>
              {keepText}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** Seconds left of a rest that ends at `endsAt` (epoch ms), counted from `now()` (not an accumulated interval). */
export function useCountdown(endsAt: number | null, now: () => number = Date.now): number {
  const left = () => (endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now()) / 1000)));
  const [value, setValue] = useState(left);
  useEffect(() => {
    setValue(left());
    if (endsAt === null) return undefined;
    const id = setInterval(() => setValue(left()), 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt]);
  return value;
}

/* ------------------------------------------------------------------------------------------------ SetTimer */

export interface SetTimerProps {
  /** "Série 1 de 3", "Prepare-se", "Troque de lado", "Série em pausa". */
  readonly label: string;
  /** The digits as they are read: "0:18", "12:46", or only the seconds while taking position. */
  readonly time: string;
  /** "Alvo: 30 s", "Alvo de 20:00 alcançado". */
  readonly meta?: ReactNode;
  /** What is left of a countdown or what is done of a stopwatch's target (0 to 1). */
  readonly fraction: number;
  readonly ariaLabel: string;
  /** Taking position or changing sides: the digits are dimmed. */
  readonly prepare?: boolean;
  readonly paused?: boolean;
  readonly targetReached?: boolean;
  /** "Pausar" or "Retomar"; no action without it. */
  readonly pauseText?: string | undefined;
  readonly onTogglePause?: () => void;
  readonly cancelText: string;
  readonly onCancel: () => void;
}

/**
 * Clock of a set done by time, in the place of the RestTimer. It does not announce each second: what a screen reader
 * hears goes in a region of the screen.
 */
export function SetTimer({ label, time, meta, fraction, ariaLabel, prepare, paused, targetReached, pauseText, onTogglePause, cancelText, onCancel }: SetTimerProps) {
  return (
    <section
      className={cx('mfp-set-timer', prepare && 'mfp-set-timer--prep', paused && 'mfp-set-timer--paused', targetReached && 'mfp-set-timer--target')}
      role="timer"
      aria-live="off"
      aria-label={ariaLabel}
      style={{ ['--mfp-set-timer-value' as string]: Math.max(0, Math.min(1, fraction)).toFixed(3) }}
    >
      <p className="mfp-set-timer__label">{label}</p>
      <p className="mfp-set-timer__time">{time}</p>
      {meta ? <p className="mfp-set-timer__meta">{meta}</p> : null}
      <div className="mfp-set-timer__track" aria-hidden="true">
        <div className="mfp-set-timer__fill" />
      </div>
      <div className="mfp-set-timer__actions">
        {pauseText ? (
          <button type="button" className="mfp-set-timer__action" onClick={onTogglePause}>
            <Glyph d={paused ? PLAY : PAUSE} />
            {pauseText}
          </button>
        ) : null}
        <button type="button" className="mfp-set-timer__action mfp-set-timer__action--quiet" onClick={onCancel}>
          <Glyph d={CANCEL} />
          {cancelText}
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------- SetTable, SetRow */

export interface SetTableProps {
  readonly label: string;
  /** Column headers: index, value columns (one or two), and the hidden "done" header. */
  readonly headers: { readonly index: string; readonly values: ReadonlyArray<string>; readonly done: string };
  readonly addLabel?: string;
  readonly onAdd?: () => void;
  /** "Remover série", beside the one that adds; absent when there is no set to remove. */
  readonly removeLabel?: string | undefined;
  readonly onRemove?: () => void;
  readonly className?: string;
  readonly children?: ReactNode;
}

export function SetTable({ label, headers, addLabel, onAdd, removeLabel, onRemove, className, children }: SetTableProps) {
  const add = addLabel ? (
    <button type="button" className="mfp-set-table__add" onClick={onAdd}>
      <Glyph d={PLUS} className="mfp-button__icon" />
      {addLabel}
    </button>
  ) : null;
  return (
    <div className={cx('mfp-set-table', headers.values.length === 1 && 'mfp-set-table--reps', className)} role="table" aria-label={label}>
      <div className="mfp-set-table__head" role="row">
        <span role="columnheader">{headers.index}</span>
        {headers.values.map((h) => (
          <span key={h} role="columnheader">
            {h}
          </span>
        ))}
        <span role="columnheader">
          <span className="mfp-visually-hidden">{headers.done}</span>
        </span>
      </div>
      {children}
      {removeLabel ? (
        <div className="mfp-set-table__actions">
          {add}
          <button type="button" className="mfp-set-table__add" onClick={onRemove}>
            <Glyph d={MINUS} className="mfp-button__icon" />
            {removeLabel}
          </button>
        </div>
      ) : (
        add
      )}
    </div>
  );
}

export interface SetCell {
  readonly value: string;
  /** Editable on the current row: accessible name of the input. */
  readonly inputLabel?: string;
  /** `text` for a time ("1:30"): the numeric keyboards have no colon. */
  readonly inputMode?: 'decimal' | 'numeric' | 'text';
  readonly onChange?: (value: string) => void;
  readonly hint?: ReactNode;
  /** "Recorde" mark next to the value. */
  readonly record?: ReactNode;
  /** Takes the focus when the row opens (a set just added that is the current one). */
  readonly autoFocus?: boolean;
}

export interface SetRowProps {
  readonly index: number;
  readonly status: 'pending' | 'current' | 'done' | 'skipped';
  readonly cells: ReadonlyArray<SetCell>;
  /** Accessible name of the check ("Registrar série 2", "Feita", "Série 3"); without it the row has no check (a workout not started). */
  readonly checkLabel?: string;
  /** On the current row the check submits the row (Enter in an input does the same). */
  readonly onSubmit?: () => void;
  /** On the other rows the check becomes a button with `checkLabel` (e.g. "Corrigir série 1" on a done set). */
  readonly onSelect?: () => void;
  /** The keyboard was closed on the current row: the focus left it and no other control was touched. */
  readonly onDismiss?: () => void;
}

const CONTROL = 'a, button, input, select, textarea, label, summary, [role="button"]';
/** A touch on a control takes the focus off the input right after (Safari gives no `relatedTarget`). */
const TOUCH_MS = 1000;

/** Tells "the keyboard was closed" from "another control was touched", when the focus leaves the row. */
function useDismiss(onDismiss: (() => void) | undefined) {
  const touched = useRef({ at: -TOUCH_MS, on: null as Element | null });
  const listen = !!onDismiss;
  useEffect(() => {
    if (!listen) return undefined;
    const note = (e: Event) => {
      touched.current = { at: performance.now(), on: e.target instanceof Element ? e.target.closest(CONTROL) : null };
    };
    document.addEventListener('pointerdown', note, true);
    return () => document.removeEventListener('pointerdown', note, true);
  }, [listen]);
  return (e: FocusEvent<HTMLFormElement>) => {
    // Another field, another control, or the whole window lost the focus (the input is still the active element).
    if (!onDismiss || e.relatedTarget || document.activeElement === e.target) return;
    const { at, on } = touched.current;
    if (on && on !== e.target && performance.now() - at < TOUCH_MS) return;
    onDismiss();
  };
}

export function SetRow({ index, status, cells, checkLabel, onSubmit, onSelect, onDismiss }: SetRowProps) {
  const current = status === 'current';
  const left = useDismiss(current ? onDismiss : undefined);
  const content = (
    <>
      <span className="mfp-set-row__index" role="cell">
        {index}
      </span>
      {cells.map((c, i) => (
        <span key={i} className="mfp-set-row__value" role="cell">
          {current && c.inputLabel ? (
            <input
              className="mfp-set-row__input"
              aria-label={c.inputLabel}
              value={c.value}
              inputMode={c.inputMode ?? 'numeric'}
              enterKeyHint="done"
              autoFocus={c.autoFocus}
              onChange={(e) => c.onChange?.(e.target.value)}
            />
          ) : (
            c.value
          )}
          {c.record ? (
            <span className="mfp-set-row__record">
              <Glyph d={STAR} />
              {c.record}
            </span>
          ) : null}
          {c.hint ? <span className="mfp-set-row__hint">{c.hint}</span> : null}
        </span>
      ))}
      <span role="cell">
        {checkLabel === undefined ? null : current && onSubmit ? (
          <button type="submit" className="mfp-set-row__check" aria-label={checkLabel}>
            <Glyph d={CHECK} />
          </button>
        ) : onSelect ? (
          <button type="button" className="mfp-set-row__check" aria-label={checkLabel} onClick={onSelect}>
            <Glyph d={CHECK} />
          </button>
        ) : (
          <span className="mfp-set-row__check" role="img" aria-label={checkLabel}>
            <Glyph d={CHECK} />
          </span>
        )}
      </span>
    </>
  );
  const cls = cx('mfp-set-row', status !== 'pending' && `mfp-set-row--${status}`);
  if (current && onSubmit) {
    return (
      <form
        className={cls}
        role="row"
        onBlur={left}
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        {content}
      </form>
    );
  }
  return (
    <div className={cls} role="row">
      {content}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ StatGroup */

export interface Stat {
  readonly label: ReactNode;
  readonly value: ReactNode;
  /** A line under the value, in the caption style (the Progresso prototype: "faltam 113 dias" under the deadline). */
  readonly detail?: ReactNode;
  readonly accent?: boolean;
}

export function StatGroup({ stats, className, ...rest }: HTMLAttributes<HTMLDListElement> & { readonly stats: ReadonlyArray<Stat> }) {
  return (
    <dl className={cx('mfp-stat-group', className)} {...rest}>
      {stats.map((s, i) => (
        <div key={i} className={cx('mfp-stat', s.accent && 'mfp-stat--accent')}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
          {s.detail ? <dd className="mfp-stat__detail">{s.detail}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/* -------------------------------------------------------------------------------------- StepProgress */

export interface Step {
  /** Accessible name ("Exercício 4 de 7: Pullover com halter (atual)"). */
  readonly label: string;
  /** `partial`: with sets done but not finished, and not the one on screen. */
  readonly status: 'done' | 'current' | 'pending' | 'skipped' | 'partial';
  /** The last page of the session (the summary): a short, outlined segment. */
  readonly summary?: boolean;
  readonly disabled?: boolean;
}

export interface StepProgressProps {
  readonly label: string;
  readonly steps: ReadonlyArray<Step>;
  /** Visible caption under the segments (not only color); leave it out when the caller shows it between "previous" and "next". */
  readonly caption?: ReactNode;
  readonly onSelect?: (index: number) => void;
  readonly className?: string;
}

export function StepProgress({ label, steps, caption, onSelect, className }: StepProgressProps) {
  return (
    <div className={className}>
      <ol className="mfp-step-progress" aria-label={label}>
        {steps.map((s, i) => (
          <li key={i} className={cx('mfp-step-progress__step', s.summary && 'mfp-step-progress__step--summary', (!s.summary || s.status === 'current') && `mfp-step-progress__step--${s.status}`)}>
            <button type="button" className="mfp-step-progress__btn" aria-label={s.label} aria-current={s.status === 'current' ? 'step' : undefined} disabled={s.disabled} onClick={() => onSelect?.(i)} />
          </li>
        ))}
      </ol>
      {caption ? <p className="mfp-step-progress__label">{caption}</p> : null}
    </div>
  );
}
