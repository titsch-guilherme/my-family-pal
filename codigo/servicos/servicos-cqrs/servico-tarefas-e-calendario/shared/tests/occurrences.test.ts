import { describe, expect, it } from 'vitest';
import {
  addDays,
  applyFamilyEvent,
  boardOf,
  copySks,
  dayRange,
  isDayCompleted,
  mainSk,
  occurrenceKey,
  occurrencesIn,
  occurrencesOf,
  parseKey,
  stateOn,
  type DirectoryMember,
  type FamilyDirectory,
  type TaskMark,
  type TaskSeries,
  type Window,
} from '../src/index.ts';
import { DIRECTORY, doneOn, mark, series } from './helpers.ts';

const windowOf = (tasks: TaskSeries[], marks: TaskMark[], from: string, to: string, today: string, directory: FamilyDirectory = DIRECTORY): Window => ({
  directory,
  from,
  to,
  today,
  tasks: new Map(tasks.map((t) => [t.id, t])),
  marks: new Map(marks.map((m) => [m.id, m])),
});
const ANA = DIRECTORY.members[0] as DirectoryMember;
const daily = { mode: 'scheduled', frequency: 'daily', interval: 1 } as const;
const weekly = { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['MO', 'TH'] } as const;

/** Small deterministic generator: the same cases on every run. */
const random = (seed: number) => () => {
  seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
  return seed / 2_147_483_648;
};

describe('properties of the calculation (ADR-0087, item 10)', () => {
  const cases = Array.from({ length: 300 }, (_, i) => {
    const next = random(i + 1);
    const pick = <T>(values: ReadonlyArray<T>): T => values[Math.floor(next() * values.length)] as T;
    const type = pick(['routine', 'chore'] as const);
    const rule = pick([
      daily,
      weekly,
      { ...weekly, interval: 2 },
      { mode: 'scheduled', frequency: 'daily', interval: 4 } as const,
      ...(type === 'chore' ? [{ mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 31 } as const] : []),
    ]);
    const task = series({
      type,
      recurrence: rule,
      date: addDays('2026-10-01', Math.floor(next() * 60)),
      dayParts: type === 'routine' ? ['morning', 'evening'] : [],
      assignment: pick([{ kind: 'members', memberIds: ['ana', 'bia'] }, ...(type === 'chore' ? [{ kind: 'open' } as const, { kind: 'rotation', memberIds: ['ana', 'bia', 'caio'] } as const] : [])]),
    });
    const today = addDays('2026-12-20', Math.floor(next() * 14));
    const marks = occurrencesOf(task, DIRECTORY, '2026-10-01', today, today)
      .filter((o) => (o.date as string) <= today && next() < 0.4)
      .map((o) => mark(o.key, next() < 0.8 ? doneOn(o.date as string, o.memberId ?? 'bia') : { skip: { by: 'ana', on: o.date as string } }));
    return { task, today, marks };
  });

  it('a routine is never pending and never closed as not done', () => {
    for (const { task, today, marks } of cases.filter((c) => c.task.type === 'routine')) {
      const states = boardOf(windowOf([task], marks, addDays(today, -6), today, today), ANA).flatMap((d) => d.members.flatMap((m) => m.occurrences.map((o) => o.state)));
      expect(states.filter((s) => s === 'pending' || s === 'notDone')).toEqual([]);
    }
  });

  it('a chore has at most one occurrence waiting per member in the board of today', () => {
    for (const { task, today, marks } of cases.filter((c) => c.task.type === 'chore')) {
      const day = boardOf(windowOf([task], marks, today, today, today), ANA)[0];
      for (const group of [day?.open ?? [], ...(day?.members.map((m) => m.occurrences) ?? [])]) {
        expect(group.filter((o) => o.state === 'todo' || o.state === 'pending').length).toBeLessThanOrEqual(1);
      }
    }
  });

  it('the same input gives the same board, and a day looks the same alone or inside a week', () => {
    for (const { task, today, marks } of cases) {
      const week = boardOf(windowOf([task], marks, addDays(today, -3), addDays(today, 3), today), ANA);
      expect(boardOf(windowOf([task], marks, addDays(today, -3), addDays(today, 3), today), ANA)).toEqual(week);
      for (const day of week) expect(boardOf(windowOf([task], marks, day.date, day.date, today), ANA)[0]).toEqual(day);
    }
  });
});

describe('rotation (RN-TAR-CHORE-015)', () => {
  const task = series({ recurrence: daily, assignment: { kind: 'rotation', memberIds: ['ana', 'bia', 'caio'] } });
  const turns = (directory: FamilyDirectory) =>
    occurrencesOf(task, directory, '2026-12-01', '2026-12-08', '2026-12-01').map((o) => o.memberId);

  it('moves at every cycle', () => {
    expect(turns(DIRECTORY)).toEqual(['ana', 'bia', 'caio', 'ana', 'bia', 'caio', 'ana', 'bia']);
  });

  it('goes on without a member who left, from the day they left', () => {
    const without = applyFamilyEvent(DIRECTORY, 'MemberRemoved', { memberId: 'bia' }, '2026-12-04T10:00:00.000Z');
    expect(without).not.toBe('unchanged');
    // Before the 4th nothing changes; on the 4th it is Ana's turn, then Caio's, who comes after Bia.
    expect(turns(without as FamilyDirectory)).toEqual(['ana', 'bia', 'caio', 'ana', 'caio', 'ana', 'caio', 'ana']);
    const alone = applyFamilyEvent(without as FamilyDirectory, 'MemberLeft', { memberId: 'ana' }, '2026-12-06T10:00:00.000Z');
    expect(turns(alone as FamilyDirectory).slice(5)).toEqual(['caio', 'caio', 'caio']);
  });

  it('does not take for gone a member whose MemberJoined is still to come', () => {
    const waiting = { ...DIRECTORY, members: DIRECTORY.members.map((m) => (m.memberId === 'bia' ? { ...m, status: 'removed', partsAt: { status: '' } } as const : m)) };
    // The others keep their days: once she arrives, nothing changes place.
    expect(turns(waiting)[0]).toBe('ana');
    expect(turns(waiting)).toEqual(turns(DIRECTORY));
  });
});

describe('after completion (RN-TAR-CHORE-011)', () => {
  it('two links on the same date do not share a key, and the done one stays in the board', () => {
    const task = series({ recurrence: { mode: 'afterCompletion', delay: null }, chain: { ana: { n: 1, date: '2026-12-23' } }, date: '2026-12-23' });
    const first = occurrenceKey({ seriesId: 'S1', date: '2026-12-23', link: 0, memberId: 'ana', dayPart: null });
    const [day] = boardOf(windowOf([task], [mark(first, doneOn('2026-12-23'))], '2026-12-23', '2026-12-23', '2026-12-23'), ANA);
    expect(day?.members[0]?.occurrences.map((o) => o.state)).toEqual(['done', 'todo']);
    expect(day?.members[0]?.progress).toEqual({ done: 1, total: 2 });
  });
});

describe('storage and keys', () => {
  it('reads back its own keys and refuses anything else', () => {
    const parts = { seriesId: 'S1', date: '2026-12-23', memberId: null, dayPart: 'evening' } as const;
    expect(parseKey(occurrenceKey(parts))).toEqual(parts);
    expect(parseKey(occurrenceKey({ ...parts, date: null, memberId: 'ana', dayPart: null }))).toMatchObject({ date: null, memberId: 'ana' });
    for (const text of ['', 'S1', 'S1~amanhã~ana', 'S1~2026-12-23~ana~noon', 'S1~2026-12-23~ana~morning~x']) expect(parseKey(text)).toBeUndefined();
  });

  it('copies a mark to the day it is shown on, and lists only the series still open', () => {
    const late = mark('S1~2026-12-21~ana', doneOn('2026-12-23'));
    expect(copySks(late)).toEqual(['SHOWN#2026-12-23#S1~2026-12-21~ana']);
    expect(copySks(mark('S1~2026-12-23~ana', doneOn('2026-12-23')))).toEqual([]);
    expect(copySks(series({}))).toEqual(['OPEN#S1']);
    expect(copySks(series({ finished: true }))).toEqual([]);
    const [low, high] = dayRange('MARK', '2026-12-21', '2026-12-21');
    const sk = mainSk('MARK', late.id);
    expect(low <= sk && sk <= high).toBe(true);
    expect(mainSk('MARK', 'S1~2026-12-22~ana') > high).toBe(true);
  });

  it('a day with only skipped tasks, or none, is not a completed day', () => {
    const task = series({ recurrence: daily });
    const key = 'S1~2026-12-23~ana';
    const at = (marks: TaskMark[]) => windowOf([task], marks, '2026-12-23', '2026-12-23', '2026-12-23');
    expect(isDayCompleted(at([mark(key, { skip: { by: 'ana', on: '2026-12-23' } })]), 'ana')).toBe(false);
    expect(isDayCompleted(at([]), 'bia')).toBe(false);
    expect(isDayCompleted(at([mark(key, doneOn('2026-12-23'))]), 'ana')).toBe(true);
    expect(occurrencesIn(at([])).map((o) => stateOn(o, undefined, '2026-12-23', '2026-12-23')).filter(Boolean)).toEqual(['todo']);
  });
});
