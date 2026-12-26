// The workout in progress over the message field (approved prototype assistente-ia/Assistente, states treino-*). What is
// touched here goes to the workout, never to the assistant (RN-IA-TREINO-005).

import { Button, Chip, Dialog, formatClock, RestTimer, StepProgress, useSnackbar, WorkoutCoach, WorkoutCoachCollapsed, WorkoutCoachStrip, type CoachValue, type Step } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Coach, CoachState } from '../../../application/coach.ts';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { elapsedMs, hasLoad, hasReps, hasSets, isFinished, isOver, pendingSet, restLeft, suggested, type SetValues, type Workout, type WorkoutExercise, type WorkoutSummary } from '../../../domain/workout.ts';
import { Glyph } from './Glyph.tsx';
import { count } from './labels.ts';
import { t } from './texts.ts';
import { sessionPath, useLoadUnit, useSeconds, type LoadUnit } from './use-coach.ts';

const BOOK = 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11';
/** The last seconds of the rest that sound (RN-SAU-EXECUCAO-013). */
const PULSES = 3;

const clock = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const two = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  return `${hours > 0 ? `${hours}:` : ''}${two(Math.floor((seconds % 3600) / 60))}:${two(seconds % 60)}`;
};

const unitText = ({ pounds }: LoadUnit) => (pounds ? t.health.unitLb : t.assistant.workout.kg);

/** "30 kg × 10", "10 reps", "1:00". */
function setText(exercise: WorkoutExercise, index: number, unit: LoadUnit): string {
  const { reps, loadKg } = suggested(exercise, index);
  if (reps === undefined) return formatClock(exercise.sets[index]?.durationSeconds ?? 0);
  return loadKg ? `${count(unit.shown(loadKg))} ${unitText(unit)} × ${reps}` : `${reps} ${t.assistant.workout.repsUnit}`;
}

export interface WorkoutPanelProps {
  readonly coach: Coach;
  readonly state: CoachState;
  readonly online: boolean;
  /** The keyboard of the phone is open. */
  readonly typing: boolean;
  readonly onExpand: () => void;
  /** Sends a request to the assistant. `undefined` while it cannot. */
  readonly onAsk: ((request: string) => void) | undefined;
  readonly onDone: (summary: WorkoutSummary) => void;
}

export function WorkoutPanel({ state, ...props }: WorkoutPanelProps) {
  const { workout } = state;
  if (!workout) return null;
  if (!state.open) {
    return (
      <WorkoutCoachStrip
        title={t.assistant.workout.panel}
        workout={workout.name ?? t.workouts.freeWorkout}
        action={{ label: state.left ? t.assistant.workout.backToWorkout : t.assistant.workout.continueWithAssistant, onPress: props.coach.enter }}
      />
    );
  }
  return <OpenPanel {...props} workout={workout} values={state.values} ending={state.ending} />;
}

type OpenPanelProps = Omit<WorkoutPanelProps, 'state'> & { readonly workout: Workout; readonly values: SetValues; readonly ending: boolean };

function OpenPanel({ coach, workout, values, ending, online, typing, onExpand, onAsk, onDone }: OpenPanelProps) {
  const { device } = useAssistantDependencies();
  const snackbar = useSnackbar();
  const unit = useLoadUnit();
  const [discarding, setDiscarding] = useState(false);
  useEffect(() => device.keepAwake(), [device]);

  const now = device.now();
  const { rest } = workout;
  useSeconds(!workout.pausedAt || rest !== null);
  const left = rest ? restLeft(rest, now) : 0;
  const pulsed = useRef(0);
  useEffect(() => {
    if (!rest || rest.pausedLeftMs !== undefined) return;
    if (left === 0) {
      // One that ended away from the panel (on the workout screen, or while it was closed) gives no late warning.
      if (pulsed.current > 0) device.restComplete();
      coach.endRest();
    } else if (left <= PULSES && pulsed.current !== left) {
      device.pulse();
    }
    pulsed.current = left;
  }, [rest, left, device, coach]);

  const { exercises, current } = workout;
  const exercise = exercises[current];
  const position = t.assistant.workout.exerciseOf(String(current + 1), String(exercises.length));
  const index = exercise ? pendingSet(exercise) : -1;
  const pending = exercise !== undefined && !isFinished(exercise);
  const byTime = exercise?.sets[index]?.durationSeconds;
  const byDistance = exercise?.sets[index]?.distanceMeters;
  /** Time or distance without a target: only the workout screen can say what was done. */
  const canLog = pending && (hasReps(exercise) || byTime !== undefined || byDistance !== undefined);
  const over = isOver(workout);

  const failed = () => snackbar({ text: t.assistant.error.failed, tone: 'error' });
  const log = async () => {
    if (!(await coach.logSet())) failed();
  };
  const skip = async () => {
    if (!(await coach.skip())) return failed();
    snackbar({
      text: t.assistant.workout.skipped,
      action: { label: t.assistant.card.undo, onAction: () => void coach.unskip(workout.sessionId, current).then((done) => (done ? undefined : failed())) },
    });
  };
  const finish = async () => {
    const summary = await coach.finish();
    if (summary) onDone(summary);
    else failed();
  };

  const target = workout.target && { name: workout.target.displayName, label: t.assistant.workout.of(workout.target.displayName) };
  const setOf = exercise && index >= 0 ? t.assistant.workout.setOf(String(index + 1), String(exercise.sets.length)) : undefined;

  if (typing && exercise) {
    return (
      <WorkoutCoachCollapsed
        label={t.assistant.workout.panel}
        exercise={exercise.name}
        status={rest ? `${t.assistant.workout.rest} · ${formatClock(left)}` : (setOf ?? t.assistant.workout.allDone)}
        action={canLog && !rest && !workout.stale ? { label: t.assistant.workout.logShort, onPress: () => void log(), disabled: !online } : undefined}
        expandLabel={t.assistant.workout.expand}
        onExpand={onExpand}
      />
    );
  }

  const steps: Step[] = exercises.map((other, step) => ({
    label: `${t.assistant.workout.exerciseOf(String(step + 1), String(exercises.length))}: ${other.name}`,
    status: step === current && !over ? 'current' : other.skipped ? 'skipped' : isFinished(other) ? 'done' : 'pending',
  }));
  const shared = {
    label: t.assistant.workout.panel,
    workout: workout.name ?? t.workouts.freeWorkout,
    progress: `${exercises.length > 0 ? `${position} · ` : ''}${t.assistant.workout.elapsed(clock(elapsedMs(workout, now)))}`,
    target,
    leaveLabel: t.assistant.workout.leaveMode,
    onLeave: coach.leave,
    steps: exercises.length > 0 ? <StepProgress label={position} steps={steps} onSelect={coach.goTo} /> : undefined,
    warning: online ? undefined : t.assistant.workout.webOffline,
  };
  const openFull = (
    <Link className="mfp-chip" to={sessionPath(workout)}>
      {t.assistant.workout.openFull}
    </Link>
  );
  const discard = {
    secondary: { label: t.assistant.workout.discard, onPress: () => setDiscarding(true), disabled: !online || ending },
  };

  if (workout.stale || over) {
    // Nothing done cannot be saved, only discarded (RN-SAU-EXECUCAO-008).
    const canFinish = hasSets(workout);
    return (
      <>
        <WorkoutCoach
          {...shared}
          variant={workout.stale ? 'idle' : 'finish'}
          exercise={exercise?.name}
          status={workout.stale ? t.assistant.workout.idle : t.assistant.workout.allDone}
          primary={
            canFinish
              ? { label: workout.stale ? t.assistant.workout.finishWithLogged : t.assistant.workout.finish, onPress: () => void finish(), busy: ending, disabled: !online, check: !workout.stale }
              : undefined
          }
          {...(workout.stale || !canFinish ? discard : {})}
        />
        <Dialog
          open={discarding}
          title={t.assistant.workout.confirm.discard}
          body={t.assistant.workout.confirm.discardEffect}
          onClose={() => setDiscarding(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setDiscarding(false)}>
                {t.assistant.confirm.cancel}
              </Button>
              <Button
                variant="danger"
                busy={ending}
                onClick={() =>
                  void coach.discard().then((done) => {
                    setDiscarding(false);
                    if (!done) failed();
                  })
                }
              >
                {t.assistant.workout.discard}
              </Button>
            </>
          }
        />
      </>
    );
  }

  if (rest) {
    return (
      <WorkoutCoach
        {...shared}
        variant="rest"
        timer={
          <RestTimer
            label={t.assistant.workout.rest}
            ariaLabel={`${t.assistant.workout.rest}: ${formatClock(left)}`}
            remainingSeconds={left}
            totalSeconds={rest.totalSeconds}
            paused={rest.pausedLeftMs !== undefined}
            next={exercise && index >= 0 ? t.assistant.workout.next(String(index + 1), setText(exercise, index, unit)) : undefined}
            minusText={t.assistant.workout.restMinus}
            plusText={t.assistant.workout.restPlus}
            minusLabel={t.assistant.workout.restMinusLabel}
            plusLabel={t.assistant.workout.restPlusLabel}
            onAdjust={coach.adjustRest}
          />
        }
        secondary={{ label: t.assistant.workout.skipRest, onPress: coach.endRest }}
      />
    );
  }

  const fields: (CoachValue | string)[] = [];
  if (pending && hasReps(exercise)) {
    const { loadKg = 0, reps = 0 } = values;
    const field = (label: string, value: string, unitLabel: string, onStep: CoachValue['onStep']): CoachValue => {
      const name = label.toLocaleLowerCase();
      return { label, value, unit: unitLabel, decreaseLabel: t.assistant.workout.decrease(name), increaseLabel: t.assistant.workout.increase(name), onStep };
    };
    fields.push(
      hasLoad(exercise)
        ? field(t.assistant.workout.weight, count(unit.shown(loadKg)), unitText(unit), (direction) => {
            // Read again: holding the button repeats faster than the screen is drawn.
            coach.adjust({ loadKg: unit.stepped(coach.current().values.loadKg ?? 0, direction, exercise.dumbbell) });
          })
        : t.assistant.workout.bodyweight,
      field(t.assistant.workout.reps, String(reps), t.assistant.workout.repsUnit, (direction) => coach.adjust({ reps: (coach.current().values.reps ?? 0) + direction })),
    );
  } else if (byTime !== undefined) {
    fields.push(formatClock(byTime));
  }
  return (
    <WorkoutCoach
      {...shared}
      variant="set"
      exercise={exercise?.name}
      status={exercise?.skipped ? t.assistant.workout.skipped : (setOf ?? (exercise ? t.assistant.workout.allDone : undefined))}
      values={fields}
      primary={canLog ? { label: t.assistant.workout.logSet, onPress: () => void log(), disabled: !online, check: true } : undefined}
      more={
        exercise ? (
          <>
            {pending && !canLog ? openFull : null}
            <Chip mode="action" icon={<Glyph d={BOOK} />} disabled={!onAsk} onClick={() => onAsk?.(`${t.assistant.workout.howTo}: ${exercise.name}`)}>
              {t.assistant.workout.howTo}
            </Chip>
            {pending ? (
              <Chip mode="action" disabled={!online} onClick={() => void skip()}>
                {t.assistant.workout.skip}
              </Chip>
            ) : null}
          </>
        ) : (
          openFull
        )
      }
    />
  );
}
