// The clock of a set done by time on ExecucaoTreino (RF-SAU-EXECUCAO-016): what the panel, the main button and the screen
// reader say at each moment. The rules are in domain/session-timer.ts.

import { SetTimer } from '@mfp/ui';
import { restSoundChoice } from '@mfp/web-navigation';
import { useEffect, useRef, useState } from 'react';
import type { SessionDevice } from '../../../domain/session-device.ts';
import type { ActiveSession, SessionExercise } from '../../../domain/session.ts';
import { isFirstSide, readTimer, timerCue, type SetTimerState, type TimerReading } from '../../../domain/session-timer.ts';
import { clockDigits, setTime } from './set-time.ts';
import { useTick } from './session-state.ts';
import { t } from './texts.ts';

/** Often enough for the digits to follow the time closely. */
const TICK_MS = 250;

interface SetClockOptions {
  readonly session: ActiveSession;
  readonly started: boolean;
  readonly now: () => number;
  readonly device: SessionDevice;
  /** A countdown got to zero: its set is logged by itself, with the moment it ended. */
  readonly onFinished: (timer: SetTimerState, seconds: number, at: number) => void;
}

/** Reads the clock of the session, sounds its signals and logs the set when a countdown ends. */
export function useSetClock({ session, started, now, device, onFinished }: SetClockOptions): { readonly reading: TimerReading | null; readonly announcement: string } {
  const timer = started ? (session.timer ?? null) : null;
  useTick(!!timer && !timer.paused, TICK_MS);
  const reading = timer && readTimer(timer, now());
  const exercise = timer ? session.exercises[timer.exercise] : undefined;
  const cue = timer && timerCue(timer, now());
  const sounded = useRef<string | null>(null);
  const logged = useRef<number | null>(null);
  const [timeUp, setTimeUp] = useState('');

  useEffect(() => {
    if (cue && cue !== sounded.current) {
      // The rest end sound of the account (RF-SAU-EXECUCAO-014): its long tone when a count reaches zero.
      if (cue === 'end' || cue === 'side') device.restComplete(restSoundChoice());
      else device.pulse(restSoundChoice());
      if (cue === 'target' && exercise) device.notify(t.health.joinDot(exercise.exerciseName, t.session.setTargetReached(setTime(timer!.targetSeconds!))));
    }
    sounded.current = cue;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cue]);

  const finishedAt = reading?.finished?.at ?? null;
  useEffect(() => {
    // Once for each countdown: when the service refuses the set, "Parar e registrar" tries again.
    if (!timer || !exercise || finishedAt === null || logged.current === finishedAt) return;
    logged.current = finishedAt;
    const text = t.session.setTimeUpNotification(timer.set + 1, exercise.exerciseName);
    setTimeUp(text);
    device.notify(text);
    onFinished(timer, reading!.finished!.seconds, finishedAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAt]);

  return { reading, announcement: reading && !reading.finished ? announcementOf(reading) : timeUp };
}

/** The start, half, the last 10 s and the changes, never each second: the text only changes when there is news. */
function announcementOf({ timer, phase, seconds, targetReached }: TimerReading): string {
  const target = timer.targetSeconds;
  if (timer.paused) return t.session.setPaused;
  if (phase === 'prepare') return t.session.getReady;
  if (phase === 'switch') return t.session.switchSides;
  if (timer.mode === 'stopwatch') return targetReached ? t.session.setTargetReached(setTime(target!)) : t.session.stopwatchStartedA11y;
  const half = Math.floor(target! / 2);
  if (seconds <= 10 && half > 10) return t.session.tenSecondsLeftA11y;
  return seconds <= half ? t.session.halfwayA11y(setTime(half)) : t.session.countdownStartedA11y(setTime(target!));
}

interface PanelProps {
  readonly reading: TimerReading;
  readonly exercise: SessionExercise;
  readonly onTogglePause: () => void;
  readonly onCancel: () => void;
}

export function SetClockPanel({ reading, exercise, onTogglePause, onCancel }: PanelProps) {
  const { timer, phase, seconds, targetReached } = reading;
  const counting = phase === 'run';
  const target = timer.targetSeconds === undefined ? null : setTime(timer.targetSeconds);
  const label = timer.paused ? t.session.setPaused : phase === 'prepare' ? t.session.getReady : phase === 'switch' ? t.session.switchSides : t.session.setOfTotal(timer.set + 1, exercise.sets.length);
  const time = counting ? clockDigits(seconds) : String(seconds);
  const meta =
    target === null ? undefined
    : phase === 'prepare' ? t.health.joinDot(exercise.exerciseName, target)
    : phase === 'switch' ? t.session.secondSide(exercise.exerciseName, target)
    : targetReached ? t.session.setTargetReached(target)
    : t.session.setTarget(target);
  return (
    <SetTimer
      label={label}
      time={time}
      meta={meta}
      fraction={reading.fraction}
      ariaLabel={`${exercise.exerciseName}, ${label}, ${time}`}
      prepare={!counting}
      paused={!!timer.paused}
      targetReached={targetReached && !timer.paused}
      // Taking position is too short to pause; the pause of the workout may still catch it there.
      pauseText={timer.paused ? t.session.resume : counting ? t.session.pause : undefined}
      onTogglePause={onTogglePause}
      cancelText={t.common.cancel}
      onCancel={onCancel}
    />
  );
}

/** Text of the main button while the clock runs. */
export const clockAction = (reading: TimerReading): string =>
  reading.phase !== 'run' ? t.session.startNow : isFirstSide(reading) ? t.session.switchSidesNow : reading.timer.mode === 'countdown' ? t.session.stopAndLog : t.session.finishSet;
