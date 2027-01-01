import { describe, expect, it } from 'vitest';
import { countedMs, hasEnded, pauseTimer, resumeTimer, shownMs, startTimer, timerText, type TaskTimer } from '../src/domain/timer.ts';

const MINUTE = 60_000;
const task = { seriesId: 's-dentes', occurrenceKey: '2026-12-08', title: 'Escovar os dentes', durationMs: 2 * MINUTE };

describe('RF-TAR-HABITO-004 Conta do cronômetro', () => {
  it('[RF-TAR-HABITO-004] C01 counts down to zero, and only then it has ended', () => {
    const timer = startTimer(task, 1_000);
    expect(timerText(shownMs(timer, 1_000), true)).toBe('2:00');
    expect(timerText(shownMs(timer, 1_000 + 61_000), true)).toBe('0:59');
    expect(hasEnded(timer, 1_000 + 2 * MINUTE - 1)).toBe(false);
    expect(hasEnded(timer, 1_000 + 2 * MINUTE)).toBe(true);
    // Late to be looked at: it stays at zero.
    expect(timerText(shownMs(timer, 10 * MINUTE), true)).toBe('0:00');
  });

  it('[RF-TAR-HABITO-004] C02 the time of a pause does not count, whichever the number of pauses', () => {
    let timer = pauseTimer(startTimer(task, 0), 30_000);
    expect(shownMs(timer, 5 * MINUTE)).toBe(90_000);
    timer = pauseTimer(resumeTimer(timer, 5 * MINUTE), 5 * MINUTE + 20_000);
    expect(shownMs(timer, 60 * MINUTE)).toBe(70_000);
    expect(hasEnded(timer, 60 * MINUTE)).toBe(false);
    // Resuming one that runs changes nothing.
    const running = resumeTimer(timer, 60 * MINUTE);
    expect(resumeTimer(running, 61 * MINUTE)).toBe(running);
  });

  it('[RF-TAR-HABITO-004] C03 is right after being kept and read again, with no tick in between', () => {
    const kept = JSON.parse(JSON.stringify(startTimer(task, 0))) as TaskTimer;
    expect(shownMs(kept, 45_000)).toBe(75_000);
    expect(hasEnded(kept, 3 * MINUTE)).toBe(true);
    // The clock of the device went back: it does not count less than nothing.
    expect(countedMs(kept, -5_000)).toBe(0);
  });

  it('[RF-TAR-HABITO-004] C04 stopped before the end it has not ended, and keeps what was counted', () => {
    const stopped = pauseTimer(startTimer(task, 0), 50_000);
    expect(hasEnded(stopped, 24 * 60 * MINUTE)).toBe(false);
    expect(countedMs(stopped, 24 * 60 * MINUTE)).toBe(50_000);
  });

  it('[RF-TAR-HABITO-004] C05 the end says nothing about the task: it only knows the time', () => {
    const timer = startTimer(task, 0);
    expect(hasEnded(timer, 2 * MINUTE)).toBe(true);
    expect(Object.keys(timer).sort()).toEqual(['countedMs', 'durationMs', 'occurrenceKey', 'runningSince', 'seriesId', 'title']);
    // Without a duration there is no end.
    expect(hasEnded(startTimer({ ...task, durationMs: null }, 0), 999 * MINUTE)).toBe(false);
  });
});
