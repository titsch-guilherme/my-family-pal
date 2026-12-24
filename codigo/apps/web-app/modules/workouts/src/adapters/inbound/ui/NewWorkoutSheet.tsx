// "Novo treino" of TreinosPlano (RF-SAU-TREINO-003 C05 to C09): the name first, then the place in the workout plan.

import { Checkbox, Chip, Field, Sheet } from '@mfp/ui';
import { useId, useState } from 'react';
import { MAX_CYCLE_DAYS, firstRestDay, nextLetter, type PlanPlacement } from '../../../domain/new-workout.ts';
import { weekOf } from '../../../domain/plan.ts';
import type { Plan, Weekday } from '../../../domain/workouts.ts';
import { dot, weekdayName } from './library-format.ts';
import { t } from './texts.ts';

const MAX_NAME = 60;

/** Mount it when the sheet opens: the suggested name and day are the ones of that moment. */
export function NewWorkoutSheet(props: {
  readonly plan: Plan | null;
  /** The plan is being created and this is its first workout: it cannot stay out of it. */
  readonly firstOfPlan?: boolean;
  /** Names of the member's workouts, for the next free letter and the weekday chips. */
  readonly workouts: ReadonlyArray<{ readonly workoutId: string; readonly name: string }>;
  readonly today: string;
  readonly onChoose: (name: string, placement: PlanPlacement | null) => void;
  /** Opens the workouts the member already has, to put one of them in the plan; absent when there is none. */
  readonly onExisting?: (() => void) | undefined;
  readonly onClose: () => void;
}) {
  const { plan } = props;
  const dayId = useId();
  const [suggested] = useState(() => {
    const letter = nextLetter(props.workouts.map((w) => w.name), t.workouts.workoutWord);
    return letter ? `${t.workouts.workoutWord} ${letter}` : '';
  });
  const [name, setName] = useState(suggested);
  const [weekday, setWeekday] = useState<Weekday | null>(() => (plan?.model === 'weekly' ? firstRestDay(plan, props.today) : null));
  const cycleDays = plan?.model === 'cycle' ? (plan.cycle ?? []).length : 0;
  const full = cycleDays >= MAX_CYCLE_DAYS;
  const [free, setFree] = useState(false);
  const [tried, setTried] = useState(false);
  const nameOk = name.trim().length >= 1 && name.trim().length <= MAX_NAME;
  const submit = () => {
    setTried(true);
    if (!nameOk) return;
    props.onChoose(name.trim(), !plan || free || full ? null : weekday ? { weekday } : { cycle: 'end' });
  };
  const help = (text: string, margin = '0') => (
    <p className="mfp-field__help" style={{ margin }}>
      {text}
    </p>
  );
  return (
    <Sheet open title={t.workouts.newWorkout} onClose={props.onClose} closeLabel={t.common.close} unsaved={name !== suggested}>
      <form
        className="tp-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label={t.workouts.workoutName} value={name} maxLength={80} data-autofocus onFocus={(e) => e.target.select()} onChange={(e) => setName(e.target.value)} {...(tried && !nameOk ? { error: t.common.nameInvalid } : {})} />
        {plan && weekday && !free ? (
          <div role="radiogroup" aria-labelledby={dayId}>
            <p className="mfp-field__label" id={dayId} style={{ margin: '0 0 8px' }}>
              {t.workouts.newWorkoutDay}
            </p>
            <div className="tp-weekdays">
              {weekOf(plan.days).map((d) => {
                const there = d.workoutId ? props.workouts.find((w) => w.workoutId === d.workoutId)?.name : undefined;
                return (
                  <Chip key={d.weekday} mode="radio" selected={weekday === d.weekday} aria-label={there ? dot(weekdayName(d.weekday), there) : weekdayName(d.weekday)} onClick={() => setWeekday(d.weekday)}>
                    {there ? dot(weekdayName(d.weekday, 'short'), there.charAt(0)) : weekdayName(d.weekday, 'short')}
                  </Chip>
                );
              })}
            </div>
            {help(t.workouts.newWorkoutDayHelp, '8px 0 0')}
          </div>
        ) : null}
        {plan?.model === 'cycle' && !free ? help(full ? t.workouts.newWorkoutPlanFull(MAX_CYCLE_DAYS) : t.workouts.newWorkoutAtEnd(t.workouts.dayN(cycleDays + 1))) : null}
        {plan ? null : help(t.workouts.newWorkoutNoPlan)}
        {plan && !full && !props.firstOfPlan ? <Checkbox card label={t.workouts.freeWorkoutChoice} description={t.workouts.freeWorkoutChoiceHint} checked={free} onChange={(e) => setFree(e.target.checked)} /> : null}
        <button type="submit" className="mfp-button mfp-button--primary mfp-button--lg">
          {t.workouts.chooseExercises}
        </button>
        {props.onExisting ? (
          <button type="button" className="mfp-button mfp-button--text" onClick={props.onExisting}>
            {t.workouts.useExistingWorkout}
          </button>
        ) : null}
      </form>
    </Sheet>
  );
}
