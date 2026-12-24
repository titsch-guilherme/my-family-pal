// WorkoutCoach (approved, 3-aprovado/WorkoutCoach): the workout in progress inside the assistant. One thing to do at a time,
// with large targets. The texts and the state come from who uses it; the touches never go through the assistant.

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { Avatar, IconButton } from './display.tsx';
import { Button } from './components.tsx';

const LEAVE = 'M6 9l6 6 6-6';
const EXPAND = 'M6 15l6-6 6 6';
const MINUS = 'M5 12h14';
const PLUS = 'M12 5v14M5 12h14';
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const DUMBBELL = 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11';

function Icon({ d, className }: { readonly d: string; readonly className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const HOLD_MS = 400;
const REPEAT_MS = 120;

/** A touch is one step; holding it repeats. */
function StepButton({ label, icon, onStep, disabled }: { readonly label: string; readonly icon: string; readonly onStep: () => void; readonly disabled: boolean | undefined }) {
  const step = useRef(onStep);
  step.current = onStep;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const repeated = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const hold = (event: PointerEvent) => {
    if (event.button !== 0) return;
    repeated.current = false;
    const again = () => {
      repeated.current = true;
      step.current();
      timer.current = setTimeout(again, REPEAT_MS);
    };
    stop();
    timer.current = setTimeout(again, HOLD_MS);
  };
  return (
    <button
      type="button"
      className="mfp-workout-coach__step"
      aria-label={label}
      disabled={disabled}
      onPointerDown={hold}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      // Holding on a touch screen would open the menu of the browser.
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        if (!repeated.current) onStep();
        repeated.current = false;
      }}
    >
      <Icon d={icon} />
    </button>
  );
}

export interface CoachValue {
  /** Name of the field ("Carga"). */
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly decreaseLabel: string;
  readonly increaseLabel: string;
  /** −1 or +1. */
  readonly onStep: (direction: -1 | 1) => void;
}

interface CoachAction {
  readonly label: string;
  readonly onPress: () => void;
  readonly busy?: boolean;
  readonly disabled?: boolean;
}

export interface WorkoutCoachProps {
  readonly variant: 'set' | 'rest' | 'finish' | 'idle';
  /** Name of the region ("Treino em andamento"). */
  readonly label: string;
  readonly workout: string;
  /** "Exercício 5 de 7 · 31:20 de treino". */
  readonly progress: string;
  /** Whose workout it is, always in sight when not of the person ("Treino de Lia"). */
  readonly target?: { readonly name: string; readonly label: string } | undefined;
  readonly leaveLabel: string;
  readonly onLeave: () => void;
  /** StepProgress. */
  readonly steps?: ReactNode;
  readonly exercise?: string | undefined;
  /** "Série 2 de 4", "Todas as séries feitas". */
  readonly status?: string | undefined;
  /** What the panel changes; a text where there is nothing to change ("Peso do corpo"). */
  readonly values?: ReadonlyArray<CoachValue | string>;
  /** RestTimer. */
  readonly timer?: ReactNode;
  /** Why nothing can be logged now. It takes the place of `more`, so that the panel does not move when the connection drops. */
  readonly warning?: string | undefined;
  readonly primary?: (CoachAction & { readonly check?: boolean }) | undefined;
  readonly secondary?: CoachAction | undefined;
  /** Chips under the main action, or a link. */
  readonly more?: ReactNode;
}

export function WorkoutCoach({ variant, label, workout, progress, target, leaveLabel, onLeave, steps, exercise, status, values, timer, warning, primary, secondary, more }: WorkoutCoachProps) {
  const now = (
    <>
      {exercise ? <h2 className="mfp-workout-coach__exercise">{exercise}</h2> : null}
      {status ? <p className="mfp-workout-coach__set">{status}</p> : null}
    </>
  );
  return (
    <section className={`mfp-workout-coach mfp-workout-coach--${variant}`} aria-label={label}>
      {target ? (
        <p className="mfp-workout-coach__target">
          <Avatar name={target.name} />
          <span>{target.label}</span>
        </p>
      ) : null}
      <div className="mfp-workout-coach__top">
        <p className="mfp-workout-coach__workout">
          <strong>{workout}</strong>
          <span>{progress}</span>
        </p>
        <IconButton label={leaveLabel} onClick={onLeave}>
          <Icon d={LEAVE} />
        </IconButton>
      </div>
      {steps}
      {variant === 'set' ? <div className="mfp-workout-coach__now">{now}</div> : now}
      {values && values.length > 0 ? (
        <div className="mfp-workout-coach__values">
          {values.map((value) =>
            typeof value === 'string' ? (
              <p key={value} className="mfp-workout-coach__bodyweight">
                {value}
              </p>
            ) : (
              <div key={value.label} className="mfp-workout-coach__value" role="group" aria-label={value.label}>
                <p className="mfp-workout-coach__number" aria-live="polite">
                  <strong>{value.value}</strong>
                  <span>{value.unit}</span>
                </p>
                <StepButton label={value.decreaseLabel} icon={MINUS} disabled={primary?.disabled} onStep={() => value.onStep(-1)} />
                <StepButton label={value.increaseLabel} icon={PLUS} disabled={primary?.disabled} onStep={() => value.onStep(1)} />
              </div>
            ),
          )}
        </div>
      ) : null}
      {timer}
      {primary ? (
        <Button
          className="mfp-workout-coach__primary"
          busy={primary.busy ?? false}
          disabled={primary.disabled}
          onClick={primary.onPress}
          {...(primary.check ? { icon: <Icon className="mfp-button__icon" d={CHECK} /> } : {})}
        >
          {primary.label}
        </Button>
      ) : null}
      {secondary ? (
        <Button variant="outline" className="mfp-workout-coach__secondary" disabled={secondary.disabled} onClick={secondary.onPress}>
          {secondary.label}
        </Button>
      ) : null}
      {warning ? (
        <p className="mfp-workout-coach__workout mfp-workout-coach__warning" role="status">
          {warning}
        </p>
      ) : more ? (
        <div className="mfp-workout-coach__more">{more}</div>
      ) : null}
    </section>
  );
}

/** One line while the keyboard is open. */
export function WorkoutCoachCollapsed({ label, exercise, status, action, expandLabel, onExpand }: {
  readonly label: string;
  readonly exercise: string;
  readonly status: string;
  readonly action?: CoachAction | undefined;
  readonly expandLabel: string;
  readonly onExpand: () => void;
}) {
  return (
    <section className="mfp-workout-coach mfp-workout-coach--collapsed" aria-label={label}>
      <div className="mfp-workout-coach__compact">
        <p className="mfp-workout-coach__compact-text">
          <strong>{exercise}</strong>
          <span>{status}</span>
        </p>
        {action ? (
          // The field keeps the focus, and with it the keyboard.
          <Button disabled={action.disabled} onPointerDown={(event) => event.preventDefault()} onClick={action.onPress}>
            {action.label}
          </Button>
        ) : null}
        <IconButton label={expandLabel} onClick={onExpand}>
          <Icon d={EXPAND} />
        </IconButton>
      </div>
    </section>
  );
}

/** Outside the workout mode, with a workout in progress. */
export function WorkoutCoachStrip({ title, workout, action }: { readonly title: string; readonly workout: string; readonly action: CoachAction }) {
  return (
    <div className="mfp-workout-coach mfp-workout-coach--strip">
      <div className="mfp-workout-coach__compact">
        <span className="mfp-chat-result__icon mfp-chat-result__icon--saude">
          <Icon d={DUMBBELL} />
        </span>
        <p className="mfp-workout-coach__compact-text">
          <strong>{title}</strong>
          <span>{workout}</span>
        </p>
        <Button variant="secondary" className="mfp-workout-coach__secondary" onClick={action.onPress}>
          {action.label}
        </Button>
      </div>
    </div>
  );
}
