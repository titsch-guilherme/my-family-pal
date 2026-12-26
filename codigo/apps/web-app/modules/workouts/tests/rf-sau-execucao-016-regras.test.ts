// RF-SAU-EXECUCAO-016: the rules of the clock of a set done by time (domain/session-timer.ts), without a screen.
import { describe, expect, it } from 'vitest';
import { createFakeSessionState } from '../src/adapters/outbound/fake-session-gateway.ts';
import { GUILHERME, NOW } from '../src/adapters/outbound/fake-household.ts';
import { pauseWorkout, resumeWorkout } from '../src/domain/session-pause.ts';
import { addExerciseAfter, removeSet, logSet, skipExercise, swapExercise, type ActiveSession } from '../src/domain/session.ts';
import { MAX_SET_SECONDS, cancelTimer, endFirstSide, isFirstSide, otherTimer, readTimer, secondsToLog, skipPrepare, startTimer, timerCue, toggleTimer } from '../src/domain/session-timer.ts';
import { clockDigits, parseSetTime, setTime } from '../src/adapters/inbound/ui/set-time.ts';

const S = 1000;
/** "Cardio e core": Corrida (1 × 20:00), Prancha (3 × 30 s) and Prancha lateral (2 × 30 s, one side at a time). */
const cardio = (): ActiveSession => {
  const s = createFakeSessionState('contagem', false).sessions.get(GUILHERME)!;
  return { ...s, exercises: s.exercises.map((e) => ({ ...e, sets: e.sets.map(({ completedAt: _c, ...x }) => x) })) };
};
const [RUN, PLANK, SIDE] = [0, 1, 2];
const begin = (exercise: number, target: number | undefined = cardio().exercises[exercise]!.sets[0]!.durationSeconds) => startTimer(cardio(), exercise, target, NOW);
const at = (s: ActiveSession, seconds: number) => readTimer(s.timer!, NOW + seconds * S);

describe('RF-SAU-EXECUCAO-016 Relógio da série', () => {
  it('[RF-SAU-EXECUCAO-016] C01 Iniciar a contagem regressiva', () => {
    const resting = { ...cardio(), rest: { endsAt: NOW + 40 * S, totalSeconds: 60 } };
    const s = startTimer(resting, PLANK, 30, NOW);
    expect(s.rest).toBeNull();
    expect(at(s, 0)).toMatchObject({ phase: 'prepare', seconds: 5 });
    expect(at(s, 4.9)).toMatchObject({ phase: 'prepare', seconds: 1 });
    expect(at(s, 5)).toMatchObject({ phase: 'run', seconds: 30, fraction: 1 });
    expect(readTimer(skipPrepare(s, NOW + 2 * S).timer!, NOW + 2 * S)).toMatchObject({ phase: 'run', seconds: 30 });
    // Without a target there is nothing to count down from.
    expect(startTimer(cardio(), PLANK, undefined, NOW).timer).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-016] C02 Contagem chega ao fim', () => {
    const s = begin(PLANK);
    expect(at(s, 34.9)).toMatchObject({ seconds: 1, finished: null });
    // The moment it ended, not the moment someone looked: the rest counts from there.
    expect(at(s, 300).finished).toEqual({ seconds: 30, at: NOW + 35 * S });
    const cues = [31.5, 32, 33, 34, 34.5, 35, 36, 40].map((sec) => timerCue(s.timer!, NOW + sec * S));
    expect(cues).toEqual([null, '1:3', '1:2', '1:1', '1:1', 'end', 'end', null]);
  });

  it('[RF-SAU-EXECUCAO-016] C03 Parar antes do fim', () => {
    const read = at(begin(PLANK), 5 + 22);
    expect(read.seconds).toBe(8);
    expect(secondsToLog(read)).toBe(22);
    // The digits and what is logged agree inside a second, and a set has at least 1 s.
    expect(at(begin(PLANK), 5 + 22.6)).toMatchObject({ seconds: 8, doneSeconds: 22 });
    expect(secondsToLog(at(begin(PLANK), 5.2))).toBe(1);
  });

  it('[RF-SAU-EXECUCAO-016] C04 Um lado de cada vez', () => {
    const s = begin(SIDE);
    expect(isFirstSide(at(s, 10))).toBe(true);
    expect(at(s, 35)).toMatchObject({ phase: 'switch', seconds: 5, finished: null });
    expect(timerCue(s.timer!, NOW + 35 * S)).toBe('side');
    expect(at(s, 40)).toMatchObject({ phase: 'run', seconds: 30 });
    expect(isFirstSide(at(s, 40))).toBe(false);
    expect(at(s, 70).finished).toEqual({ seconds: 30, at: NOW + 70 * S });
    // One side shorter than the other: the set takes the shorter one, whichever it is.
    const shortFirst = endFirstSide(s, NOW + 25 * S);
    expect(readTimer(shortFirst.timer!, NOW + 25 * S)).toMatchObject({ phase: 'switch', seconds: 5 });
    expect(readTimer(shortFirst.timer!, NOW + 60 * S).finished?.seconds).toBe(20);
    expect(secondsToLog(readTimer(shortFirst.timer!, NOW + 42 * S))).toBe(12);
  });

  it('[RF-SAU-EXECUCAO-016] C05 Registrar com o cronômetro', () => {
    const s = begin(RUN);
    expect(at(s, 0)).toMatchObject({ phase: 'run', seconds: 0, fraction: 0 });
    expect(secondsToLog(at(s, 23 * 60 + 41))).toBe(1421);
    // It stops at 6 h, the longest a set may be, and may have no target.
    expect(at(s, 7 * 3600)).toMatchObject({ seconds: MAX_SET_SECONDS, finished: null });
    expect(readTimer(startTimer(cardio(), RUN, undefined, NOW).timer!, NOW + 90 * S)).toMatchObject({ seconds: 90, fraction: 0, targetReached: false });
  });

  it('[RF-SAU-EXECUCAO-016] C06 Cronômetro passa do alvo', () => {
    const s = begin(RUN);
    expect(at(s, 1199)).toMatchObject({ targetReached: false });
    expect(at(s, 1200)).toMatchObject({ targetReached: true, seconds: 1200, fraction: 1, finished: null });
    expect(at(s, 1300)).toMatchObject({ targetReached: true, seconds: 1300, fraction: 1 });
    expect([1199, 1200, 1201, 1203].map((sec) => timerCue(s.timer!, NOW + sec * S))).toEqual([null, 'target', 'target', null]);
  });

  it('[RF-SAU-EXECUCAO-016] C07 Pausar o relógio da série', () => {
    const paused = toggleTimer(begin(PLANK), NOW + 17 * S);
    expect(paused.pausedAt).toBeNull();
    expect(readTimer(paused.timer!, NOW + 77 * S).seconds).toBe(18);
    expect(timerCue(paused.timer!, NOW + 77 * S)).toBeNull();
    const resumed = toggleTimer(paused, NOW + 77 * S);
    expect(readTimer(resumed.timer!, NOW + 78 * S).seconds).toBe(17);
    // The pause of the workout stops it too; one paused by itself stays paused when the workout comes back.
    const stopped = pauseWorkout(begin(PLANK), NOW + 17 * S);
    expect(readTimer(stopped.timer!, NOW + 600 * S).seconds).toBe(18);
    expect(readTimer(resumeWorkout(stopped, NOW + 600 * S).timer!, NOW + 601 * S).seconds).toBe(17);
    expect(toggleTimer(stopped, NOW + 600 * S).pausedAt).toBeNull();
    expect(resumeWorkout(pauseWorkout(paused, NOW + 20 * S), NOW + 30 * S).timer!.paused).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-016] C12 App fechado durante a contagem', () => {
    const kept = JSON.parse(JSON.stringify(begin(RUN).timer));
    expect(readTimer(kept, NOW + 5 * 60 * S).seconds).toBe(300);
    expect(readTimer(kept, NOW + 7 * 60 * S)).toMatchObject({ seconds: 420, finished: null });
  });

  it('um relógio por vez: outro não começa, e o que ele contava leva o relógio junto', () => {
    const s = begin(RUN);
    expect(startTimer(s, PLANK, 30, NOW + S)).toBe(s);
    expect(otherTimer(s, PLANK)?.exerciseId).toBe('running');
    expect(otherTimer(s, RUN)).toBeNull();
    expect(cancelTimer(s).timer).toBeNull();
    const plank = begin(PLANK);
    expect(skipExercise(plank, PLANK).timer).toBeNull();
    expect(removeSet(plank, PLANK, 0).timer).toBeNull();
    expect(removeSet(plank, PLANK, 2).timer).toBe(plank.timer);
    const { sets: _s, restSeconds: _r, ...run } = plank.exercises[RUN]!;
    expect(swapExercise(plank, PLANK, run).timer).toBeNull();
    // Swapping one before it, with a set done, moves it one place too.
    expect(swapExercise(logSet(plank, RUN, 0, { durationSeconds: 60 }, new Date(NOW).toISOString()), RUN, { ...run, exerciseId: 'row' }).timer).toMatchObject({ exercise: PLANK + (RUN < PLANK ? 1 : 0), set: 0 });
    // An exercise added before it moves it one place.
    expect(addExerciseAfter(plank, RUN, { ...run, restSeconds: 90 }).timer).toMatchObject({ exercise: 2, set: 0 });
  });

  it('trocar ou adicionar um exercício por tempo dá a ele o alvo do modo', () => {
    const s = cardio();
    const { sets: _s, restSeconds: _r, ...run } = s.exercises[RUN]!;
    expect(addExerciseAfter(s, SIDE, { ...run, restSeconds: 90 }).exercises[3]!.sets).toEqual([{ durationSeconds: 1200 }]);
    const reps = { ...s, exercises: [{ ...s.exercises[PLANK]!, logType: 'reps' as const, sets: [{ reps: 12 }, { reps: 12 }] }] };
    expect(swapExercise(reps, 0, run).exercises[0]!.sets).toEqual([{ durationSeconds: 1200 }]);
    const { sets: _p, restSeconds: _q, ...plank } = s.exercises[PLANK]!;
    expect(swapExercise(reps, 0, plank).exercises[0]!.sets).toEqual([{ durationSeconds: 60 }, { durationSeconds: 60 }]);
  });

  it('o tempo aparece e se digita como na RN-SAU-EXECUCAO-017', () => {
    expect([45, 60, 90, 3900].map(setTime)).toEqual(['45 s', '1:00', '1:30', '1:05:00']);
    expect([18, 766].map(clockDigits)).toEqual(['0:18', '12:46']);
    expect(['45', '45 s', '1:30', '1:05:00', '90:00', '6:00:00'].map(parseSetTime)).toEqual([45, 45, 90, 3900, 5400, 21_600]);
    expect(['', '0', 'abc', '1:75', '1:5', '1:75:00', '6:00:01', '-5', '1,5'].map(parseSetTime)).toEqual(Array(9).fill(null));
  });
});
