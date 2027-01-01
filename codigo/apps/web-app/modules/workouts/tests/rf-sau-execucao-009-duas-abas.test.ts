// @vitest-environment jsdom
// The same workout open in two tabs or devices (DIV-2789, DEC-2800): what each one did stays, whichever gets to the
// service last.
import { afterEach, describe, expect, it } from 'vitest';
import { changesOnTheirWay } from '../src/application/session-use-cases.ts';
import { join, leftOut } from '../src/domain/session-merge.ts';
import { addExerciseAfter, addSet, doneSetCount, isDone, removeSet, setNote, type ActiveSession, type SessionExercise } from '../src/domain/session.ts';
import { done, leave, ready, start, type Wire } from './two-tabs.ts';

afterEach(leave);

describe('RF-SAU-EXECUCAO-009 Sem rede, com o treino aberto em outra aba', () => {
  it('[RF-SAU-EXECUCAO-009] C02 the set done here joins the ones the other tab saved', async () => {
    const p = await start(4);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => [0, 1, 2].forEach((i) => (s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) })));
    const told: Array<ActiveSession | null> = [];
    p.uc.onResent('m-1', (saved) => told.push(saved));
    await p.connect();
    expect(p.sets()).toEqual(['8x20', '8x20', '8x20', '12x14']);
    // The screen has all of them, to send with its next change.
    expect(doneSetCount(p.uc.adopt(p.shown(), p.shown(), told[0]!))).toBe(4);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 with no set left to do, the one done here goes to the end: none is lost', async () => {
    const p = await start(2);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => [0, 1].forEach((i) => (s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) })));
    await p.connect();
    expect(p.sets()).toEqual(['8x20', '8x20', '12x14']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set corrected in the other tab stays as corrected there', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1);
    p.there((s) => (s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: 9 }));
    await p.connect();
    expect(p.sets()).toEqual(['9x14', '12x14', '-']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set corrected here goes only when the other tab left it as it was', async () => {
    for (const [there, result] of [[undefined, '10x14'], [9, '9x14']] as const) {
      const p = await start();
      await p.logHere(0, 0);
      p.connection.mode = 'off';
      await p.here((s) => p.uc.corrected(s, 0, 0, { reps: 10, loadKg: 14 }));
      p.there((s) => {
        if (there) s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: there };
        else s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) };
      });
      await p.connect();
      expect(p.sets()[0]).toBe(result);
      await leave();
    }
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set taken out in the other tab does not come back', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1, { reps: 11, loadKg: 14 });
    p.there((s) => (s.exercises[0]!.sets = s.exercises[0]!.sets.slice(1).map((x, setIndex) => ({ ...x, setIndex }))));
    await p.connect();
    expect(p.sets().sort()).toEqual(['-', '11x14']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 an exercise taken out in the other tab comes back with the sets done here alone', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(1, 0);
    p.there((s) => s.exercises.pop());
    await p.connect();
    expect(p.service.session!.exercises.map((e) => [e.exerciseId, e.sets.length])).toEqual([['pullover', 3], ['row', 1]]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer was lost after the service took the set: it is there once, and the rest done here goes too', async () => {
    const p = await start();
    p.connection.mode = 'answers-lost';
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.here((s) => ({ ...addSet(s, 0), note: 'cansado' }));
    await p.connect();
    expect(p.sets()).toEqual(['12x14', '-', '-', '-']);
    expect(p.service.session!.note).toBe('cansado');
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer was lost and then the other tab corrected and added sets: nothing twice, nothing undone', async () => {
    const p = await start();
    p.connection.mode = 'answers-lost';
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1);
    p.there((s) => {
      s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: 9 };
      s.exercises[0]!.sets[2] = { setIndex: 2, ...done(8, 50) };
    });
    await p.connect();
    expect(p.sets()).toEqual(['9x14', '12x14', '8x20']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the workout was finished in the other tab: nothing opens it again, and the screen is told', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.service.session = null;
    const told: Array<ActiveSession | null> = [];
    p.uc.onResent('m-1', (saved) => told.push(saved));
    await p.connect();
    expect(told).toEqual([null]);
    expect(p.service.drafts).toBe(0);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 saved here without connection: it goes with the sets of both tabs, once', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    const { sent } = await p.uc.finish(p.shown(), { updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' });
    p.there((s) => (s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) }));
    await p.connect();
    await sent;
    expect(p.service.finished.map((s) => [p.sets(0, s), p.sets(1, s)])).toEqual([[['12x14', '-', '-'], ['8x20', '-']]]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 saved here with the connection back, before the sets done without it went: the workout has the sets of both tabs', async () => {
    const p = await start(4);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => [1, 2].forEach((i) => (s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) })));
    p.connection.mode = 'on';
    await p.save();
    expect(p.sets(0, p.service.finished[0]!)).toEqual(['12x14', '8x20', '8x20', '-']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer of the set was lost and it was corrected here: the correction goes', async () => {
    const p = await start(4);
    p.connection.mode = 'answers-lost';
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.here((s) => p.uc.corrected(s, 0, 0, { reps: 10, loadKg: 14 }));
    p.there((s) => (s.exercises[0]!.sets[1] = { setIndex: 1, ...done(8, 51) }));
    await p.connect();
    expect(p.sets()).toEqual(['10x14', '8x20', '-', '-']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set to do taken out here stays out', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.here((s) => removeSet(s, 0, 2));
    p.there((s) => (s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) }));
    await p.connect();
    expect([p.sets(0), p.sets(1)]).toEqual([['12x14', '-'], ['8x20', '-']]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the other changes of this tab stay where the other one changed something else', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.here((s) => ({ ...addSet(s, 1), note: 'cansado', pausedSeconds: 30 }));
    await p.here((s) => setNote(s, 0, 'pegada aberta'));
    p.there((s) => {
      s.exercises[0]!.sets[0] = { setIndex: 0, ...done(8, 50) };
      s.exercises[1]!.note = 'banco baixo';
    });
    await p.connect();
    expect([p.sets(0), p.sets(1)]).toEqual([['8x20', '-', '-'], ['-', '-', '-']]);
    expect(p.service.session).toMatchObject({ note: 'cansado', pausedSeconds: 30, exercises: [{ note: 'pegada aberta' }, { note: 'banco baixo' }] });
  });

  it('[RF-SAU-EXECUCAO-009] C02 an exercise added here without connection goes with the workout of the other tab, in whatever order it is', async () => {
    for (const reordered of [false, true]) {
      const p = await start(2);
      p.connection.mode = 'off';
      await p.here((s) => addExerciseAfter(s, 0, { ...s.exercises[0]!, exerciseId: 'curl', exerciseName: 'curl' }));
      p.there((s) => {
        s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) };
        if (reordered) s.exercises.reverse();
      });
      await p.connect();
      expect(p.service.session!.exercises.map((e) => e.exerciseId)).toEqual(reordered ? ['row', 'pullover', 'curl'] : ['pullover', 'curl', 'row']);
      expect(p.sets(p.service.session!.exercises.findIndex((e) => e.exerciseId === 'row'))).toEqual(['8x20', '-']);
      await leave();
    }
  });

  it('[RF-SAU-EXECUCAO-009] C02 the other tab, still with what it had, logs its next set: the one that came from here stays', async () => {
    const p = await start(4);
    const b = await p.otherTab();
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.connection.mode = 'on';
    await b.log(0, 0);
    await b.log(0, 1);
    await p.connect();
    expect(p.sets()).toEqual(['8x20', '8x20', '12x14', '-']);
    await b.log(0, 2);
    expect(p.sets()).toEqual(['8x20', '8x20', '12x14', '8x20']);
    expect(doneSetCount(b.shown())).toBe(4);
    await b.finish();
    expect(p.sets(0, p.service.finished[0]!)).toEqual(['8x20', '8x20', '12x14', '8x20']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 already saved in the other tab without the sets done here: it never says that it saved them', async () => {
    const p = await start(4);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    const { sent } = await p.save();
    const told = expect(sent).rejects.toThrow('finished_without_these_sets');
    p.there((s) => (s.exercises[0]!.sets[1] = { setIndex: 1, ...done(8, 51) }));
    p.service.finished.push(structuredClone(p.service.session!));
    p.service.session = null;
    await p.connect();
    await told;
    // The person asks again, now with the connection on.
    await expect(p.save()).rejects.toThrow('finished_without_these_sets');
    expect(p.sets(0, p.service.finished[0]!)).toEqual(['-', '8x20', '-', '-']);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the sets done here were refused, as it was saved in the other tab, and then the person saves: nor then', async () => {
    const p = await start(4);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.service.finished.push(structuredClone(p.service.session!));
    p.service.session = null;
    await p.connect();
    await expect(p.save()).rejects.toThrow('finished_without_these_sets');
  });

  it('[RF-SAU-EXECUCAO-009] C02 already saved in the other tab with everything done here, or with a set it took out: it is saved', async () => {
    for (const edit of [(s: Wire) => s, (s: Wire) => ((s.exercises[0]!.sets = s.exercises[0]!.sets.slice(1)), s)]) {
      const p = await start();
      await p.logHere(0, 0);
      await p.logHere(0, 1);
      p.connection.mode = 'off';
      const { sent } = await p.save();
      p.service.finished.push(edit(structuredClone(p.service.session!)));
      p.service.session = null;
      await p.connect();
      expect(await sent).toMatchObject({ offline: false });
      await leave();
    }
  });

  it('[RF-SAU-EXECUCAO-009] C02 a correction made here that the workout saved in the other tab does not have is not told as saved', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.here((s) => p.uc.corrected(s, 0, 0, { reps: 10, loadKg: 14 }));
    p.service.finished.push(structuredClone(p.service.session!));
    p.service.session = null;
    p.connection.mode = 'on';
    await expect(p.save()).rejects.toThrow('finished_without_these_sets');
  });

  it('[RF-SAU-EXECUCAO-009] C02 in whatever order the two tabs log, lose the connection and lose answers, each set is there once', async () => {
    let seed = 7;
    const upTo = (n: number) => Math.floor(((seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648) * n);
    const next = (s: ActiveSession, ex: number) => s.exercises[ex]!.sets.findIndex((x) => !isDone(x));
    for (let run = 0; run < 60; run += 1) {
      const p = await start(5);
      const b = await p.otherTab();
      const logged: number[] = [];
      const steps: string[] = [];
      for (let step = 0; step < 9; step += 1) {
        const [what, ex, reps] = [upTo(6), upTo(2), step + 1];
        const before = p.connection.mode;
        const set = next(what <= 3 ? p.shown() : b.shown(), ex);
        steps.push(`${['off', 'on', 'here', 'here', 'there', 'there'][what]} ${ex}`);
        if (what === 0) p.connection.mode = 'off';
        else if (what === 1) await p.connect();
        else if (set >= 0) {
          logged.push(reps);
          p.connection.mode = what > 3 ? 'on' : before === 'off' && upTo(3) === 0 ? 'answers-lost' : before;
          await (what > 3 ? b.log(ex, set, { reps, loadKg: 20 }) : p.logHere(ex, set, { reps, loadKg: 14 }));
          p.connection.mode = before;
        }
      }
      await p.connect();
      const there = p.service.session!.exercises.flatMap((e) => e.sets.filter((x) => x.completedAt).map((x) => x.reps!));
      expect(there.sort((x, y) => x - y), steps.join(', ')).toEqual(logged);
      await leave();
    }
  }, 30_000);

  it('[RF-SAU-EXECUCAO-009] C02 a read already on its way ends after the set starts waiting for the connection: the set is not lost', async () => {
    const p = await start(4);
    let open = () => {};
    p.reading.gate = new Promise((r) => (open = r));
    const bar = p.uc.getSessionProgress('m-1');
    await new Promise((r) => setTimeout(r, 5));
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => (s.exercises[0]!.sets[1] = { setIndex: 1, ...done(8, 50) }));
    p.reading.gate = null;
    open();
    expect((await bar) === p.uc.held('m-1')).toBe(true);
    await p.connect();
    expect(p.sets()).toEqual(['12x14', '8x20', '-', '-']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the same exercise twice in the workout, and the other tab changed the list: each one keeps its sets', async () => {
    const shown = (await start(2)).shown();
    const row = (...sets: object[]) => ({ ...shown.exercises[0]!, sets }) as SessionExercise;
    const other = shown.exercises[1]!;
    const base = { ...shown, exercises: [row(ready), other, row(ready)] };
    const mine = { ...base, exercises: [row(done(1, 10)), other, row(done(2, 11))] };
    const reps = (s: ActiveSession) => s.exercises.map((e) => e.sets.filter((x) => x.completedAt).map((x) => x.reps));
    expect(reps(join(mine, [base, mine], { ...base, revision: 9, exercises: [row(ready), row(ready)] }))).toEqual([[1], [2]]);
    // The first one, still to do, was taken out here; the other tab did a set in it meanwhile.
    const before = { ...base, exercises: [row(ready), other, row(done(2, 11), ready)] };
    const less = { ...base, exercises: [other, row(done(2, 11), ready)] };
    const theirs = { ...base, revision: 9, exercises: [row(done(3, 12)), other, row(done(2, 11), ready)] };
    expect(reps(join(less, [before, less], theirs))).toEqual([[], [2], [3]]);
    expect(leftOut(mine, [base, mine], [row(done(1, 10)), row(done(2, 11))])).toBe(false);
    expect(leftOut(mine, [base, mine], [row(done(1, 10)), row(ready)])).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-009] C02 with the same exercise repeated and both tabs changing the list, in any order, each set done is there once', async () => {
    const shown = (await start(2)).shown();
    let seed = 7;
    const upTo = (n: number): number => (seed = (seed * 48271) % 2147483647) % n;
    const row = (twin: boolean): SessionExercise => ({ ...shown.exercises[twin ? 0 : 1]!, sets: [ready, ready] });
    for (let run = 0; run < 300; run += 1) {
      let reps = 0;
      const steps: string[] = [];
      const edit = (s: ActiveSession): ActiveSession => {
        const exercises = [...s.exercises];
        const [what, i] = [upTo(5), upTo(exercises.length)];
        const e = exercises[i]!;
        const free = e.sets.findIndex((x) => !x.completedAt);
        steps.push(`${what} ${i}`);
        if (what === 0) exercises.splice(upTo(exercises.length + 1), 0, row(upTo(3) > 0));
        else if (what === 1) exercises.unshift(...exercises.splice(i, 1));
        else if (what === 2 && exercises.length > 1 && e.sets.every((x) => !x.completedAt)) exercises.splice(i, 1);
        else if (what > 2 && free >= 0) exercises[i] = { ...e, sets: e.sets.with(free, done((reps += 1), 10 + reps)) };
        return { ...s, exercises };
      };
      const base = [0, 1].reduce(edit, { ...shown, exercises: [row(true), row(false), row(true)] });
      const trail: [ActiveSession, ...ActiveSession[]] = [base];
      let theirs = base;
      steps.push('|');
      for (let n = 0; n < 6; n += 1) {
        if (upTo(2)) trail.push(edit(trail.at(-1)!));
        else theirs = edit(theirs);
      }
      const out = join(trail.at(-1)!, trail, { ...theirs, revision: 9 });
      const there = out.exercises.flatMap((e) => e.sets.filter((x) => x.completedAt).map((x) => x.reps!));
      expect(there.sort((a, b) => a - b), `${run}: ${steps.join(', ')}`).toEqual(Array.from({ length: reps }, (_, n) => n + 1));
    }
  });
});
