// Slider: a compact bar to change an amount, with the mark of the recipe and the value to type
// (05-design/design-system/componentes/3-aprovado/Slider/README.md). Texts and number formats come from the caller.

import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export interface SliderProps {
  /** "Arroz branco cru". */
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  /** The reference amount: the bar has a line there and dragging near it lands on the exact value, even off the step. */
  readonly mark?: number | undefined;
  /** What is spoken for the value: "80 g, na receita: 46 g". */
  readonly valueText: string;
  /** The number of the field, without the unit: "80". */
  readonly format: (value: number) => string;
  /** The value typed, or null when it cannot be read. It may go past the end of the bar. */
  readonly parse: (text: string) => number | null;
  /** "g", "porção". */
  readonly unit: string;
  /** Name of the number field: "Arroz branco cru, em g". */
  readonly numberLabel: string;
  /** "Na receita: 46 g". */
  readonly reference: ReactNode;
  /** The effect of the value: "290 kcal", or "Não entra". */
  readonly effect?: ReactNode;
  /** More about the amount, under the hint. */
  readonly note?: ReactNode;
  readonly noteClassName?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly onChange: (value: number) => void;
}

/** The value of a point of the bar: the mark when it is within half a step, else a multiple of the step. */
export function snapToBar(raw: number, { min, max, step, mark }: { readonly min: number; readonly max: number; readonly step: number; readonly mark?: number | undefined }): number {
  if (mark !== undefined && mark >= min && mark <= max && Math.abs(raw - mark) <= step / 2) return mark;
  // Rounded twice: 0.1 + 0.2 must not reach the caller as 0.30000000000000004.
  return Math.min(max, Math.max(min, Math.round(Math.round(raw / step) * step * 1e6) / 1e6));
}

const BIG_STEP = 5;

export function Slider(props: SliderProps) {
  const { label, value, min, max, step, mark, disabled, onChange } = props;
  const id = useId();
  /** What is being typed; the value formatted takes its place when the field loses the focus. */
  const [draft, setDraft] = useState<string | null>(null);
  const part = (v: number) => (max > min ? Math.min(1, Math.max(0, (v - min) / (max - min))) : 0);
  const change = (next: number) => {
    setDraft(null);
    if (next !== value) onChange(next);
  };
  // The arrows go to the next multiple of the step, stopping at the mark on the way: the native step cannot do both.
  const move = (steps: number) => {
    const from = Math.min(max, Math.max(min, value));
    const ahead = Math.sign(steps);
    const grid = ahead > 0 ? (Math.floor(from / step + 1e-6) + steps) * step : (Math.ceil(from / step - 1e-6) + steps) * step;
    const passesMark = mark !== undefined && Math.abs(steps) === 1 && (mark - from) * ahead > 0 && (grid - mark) * ahead > 0;
    change(passesMark ? mark : Math.min(max, Math.max(min, Math.round(grid * 1e6) / 1e6)));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, () => void> = {
      ArrowRight: () => move(1),
      ArrowUp: () => move(1),
      ArrowLeft: () => move(-1),
      ArrowDown: () => move(-1),
      PageUp: () => move(BIG_STEP),
      PageDown: () => move(-BIG_STEP),
      Home: () => change(min),
      End: () => change(max),
    };
    const act = moves[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };
  return (
    <div className="mfp-slider" style={{ '--mfp-slider-value': part(value).toFixed(4), '--mfp-slider-mark': part(mark ?? min).toFixed(4) } as CSSProperties}>
      <div className="mfp-slider__head">
        <label className="mfp-slider__label" htmlFor={id}>
          {label}
        </label>
        <span className="mfp-slider__value">
          <input
            className="mfp-slider__number"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label={props.numberLabel}
            aria-invalid={draft !== null && props.parse(draft) === null ? true : undefined}
            disabled={disabled}
            value={draft ?? props.format(value)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setDraft(e.target.value);
              const typed = props.parse(e.target.value);
              if (typed !== null && typed !== value) onChange(typed);
            }}
            onBlur={() => setDraft(null)}
          />
          <span>{props.unit}</span>
        </span>
      </div>
      <div className="mfp-slider__control">
        <input
          id={id}
          className="mfp-slider__input"
          type="range"
          min={min}
          max={max}
          step="any"
          value={Math.min(max, Math.max(min, value))}
          aria-valuetext={props.valueText}
          disabled={disabled}
          onKeyDown={onKeyDown}
          onChange={(e) => change(snapToBar(Number(e.target.value), props))}
        />
        {mark === undefined ? null : <span className="mfp-slider__mark" aria-hidden="true" />}
      </div>
      <p className="mfp-slider__hint">
        <span>{props.reference}</span>
        <span>{props.effect}</span>
      </p>
      {props.note ? <p className={props.noteClassName}>{props.note}</p> : null}
    </div>
  );
}
