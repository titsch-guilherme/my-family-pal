// ADR-0078 (DEC-801): the next read of an aggregate a command wrote waits for its version.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError, JOINING_MS, MAX_VERSIONS_PER_READ, createReadYourWrites, readYourWritesOf, versionsParam, type AggregateVersion, type HttpClient } from '../src/index.ts';

const behind = () =>
  new HttpError({ kind: 'http', correlationId: 'c-1', status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } });

describe('readYourWrites (ADR-0078)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-APP-DADOS-006] without a version written by this session the read goes as before, without minVersion', async () => {
    const tracker = createReadYourWrites();
    expect(tracker.record(undefined)).toBe(false);
    const read = vi.fn(async (minVersion: number | undefined) => ({ minVersion }));
    expect(await tracker.read('F1', read)).toEqual({ minVersion: undefined });
  });

  it('[RF-APP-DADOS-006] reads again after 1 and 2 s while behind, and the version is forgotten once read', async () => {
    const tracker = createReadYourWrites();
    expect(tracker.record([{ aggregateId: 'F1', version: 4 }, { aggregateId: 'U1', version: 2 }])).toBe(true);
    const read = vi.fn<(v: number | undefined) => Promise<string>>().mockRejectedValueOnce(behind()).mockRejectedValueOnce(behind()).mockResolvedValue('new');
    const answer = tracker.read('F1', read);
    await vi.advanceTimersByTimeAsync(1000);
    expect(read).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await answer).toBe('new');
    expect(read.mock.calls.map(([v]) => v)).toEqual([4, 4, 4]);
    expect(tracker.minVersion('F1')).toBeUndefined();
    expect(tracker.minVersion('U1')).toBe(2);
  });

  it('[RF-APP-DADOS-006] keeps the highest version of each aggregate', () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 5 }]);
    tracker.record([{ aggregateId: 'F1', version: 3 }]);
    expect(tracker.minVersion('F1')).toBe(5);
  });

  it('[RF-APP-DADOS-006] never holds the screen: after 1, 2, 4 and 8 s it reads without minVersion and shows what comes', async () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 9 }]);
    const read = vi.fn(async (minVersion: number | undefined) => {
      if (minVersion !== undefined) throw behind();
      return 'what the projection has';
    });
    const answer = tracker.read('F1', read);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await answer).toBe('what the projection has');
    expect(read.mock.calls.map(([v]) => v)).toEqual([9, 9, 9, 9, 9, undefined]);
    expect(tracker.minVersion('F1')).toBeUndefined();
  });

  it('[RF-APP-DADOS-006] a command sent while the read waits: the next read asks for the newest version (DIV-551)', async () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 1 }]);
    let projected = 0;
    const read = vi.fn(async (minVersion: number | undefined) => {
      if (projected < (minVersion ?? 0)) throw behind();
      return `v${projected}`;
    });
    const answer = tracker.read('F1', read);
    await vi.advanceTimersByTimeAsync(500);
    // The rename lands between the two reads: the projection has the creation, not the rename.
    tracker.record([{ aggregateId: 'F1', version: 2 }]);
    projected = 1;
    await vi.advanceTimersByTimeAsync(500);
    projected = 2;
    await vi.advanceTimersByTimeAsync(2000);
    expect(await answer).toBe('v2');
    expect(read.mock.calls.map(([v]) => v)).toEqual([1, 2, 2]);
    expect(tracker.minVersion('F1')).toBeUndefined();
  });

  it.each([
    ['with a version', 1, [1, 2]],
    ['without a version', undefined, [undefined, 2]],
  ])('[RF-APP-DADOS-006] a command that lands while a read %s travels makes its answer old: it is read again (DIV-551)', async (_, first, asked) => {
    const tracker = createReadYourWrites();
    if (first !== undefined) tracker.record([{ aggregateId: 'F1', version: first }]);
    const read = vi.fn(async (minVersion: number | undefined) => {
      if (minVersion === 2) return 'new';
      tracker.record([{ aggregateId: 'F1', version: 2 }]);
      return 'old';
    });
    expect(await tracker.read('F1', read)).toBe('new');
    expect(read.mock.calls.map(([v]) => v)).toEqual(asked);
    expect(tracker.minVersion('F1')).toBeUndefined();
  });

  it('[RF-APP-DADOS-006] the answer is old too when another read already waited for the new version and forgot it (DIV-551)', async () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 1 }]);
    const answers: Array<(value: string) => void> = [];
    const slow = vi.fn(() => new Promise<string>((resolve) => answers.push(resolve)));
    const one = tracker.read('F1', slow);
    const many = tracker.readMany(() => true, slow);
    tracker.record([{ aggregateId: 'F1', version: 2 }]);
    expect(await tracker.read('F1', async () => 'members')).toBe('members');
    expect(tracker.minVersion('F1')).toBeUndefined();
    answers.splice(0).forEach((answer) => answer('old'));
    await vi.advanceTimersByTimeAsync(0);
    answers.splice(0).forEach((answer) => answer('new'));
    expect(await Promise.all([one, many])).toEqual(['new', 'new']);
    expect(slow).toHaveBeenCalledTimes(4);
  });

  it('[RF-APP-DADOS-006] any other error is not waited on', async () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 2 }]);
    const refused = new HttpError({ kind: 'http', correlationId: 'c-2', status: 403, problem: { type: 'x', title: 'Forbidden', status: 403, code: 'not-a-family-member' } });
    await expect(tracker.read('F1', async () => Promise.reject(refused))).rejects.toBe(refused);
    expect(tracker.minVersion('F1')).toBe(2);
  });

  describe('readMany: a read of many documents (health, DEC-900)', () => {
    it('[RF-APP-DADOS-006] sends only the versions of the kinds the read takes, waits while behind and forgets just those', async () => {
      const tracker = createReadYourWrites();
      tracker.record([{ aggregateId: 'session/S1', version: 3 }, { aggregateId: 'workout/W1', version: 2 }, { aggregateId: 'goal/G1', version: 1 }]);
      const read = vi.fn<(v: ReadonlyArray<AggregateVersion>) => Promise<string>>().mockRejectedValueOnce(behind()).mockResolvedValue('list');
      const answer = tracker.readMany((id) => id.startsWith('session/') || id.startsWith('workout/'), read);
      await vi.advanceTimersByTimeAsync(1000);
      expect(await answer).toBe('list');
      expect(read.mock.calls.map(([v]) => versionsParam(v))).toEqual(['session/S1:3,workout/W1:2', 'session/S1:3,workout/W1:2']);
      expect(tracker.minVersion('session/S1')).toBeUndefined();
      expect(tracker.minVersion('goal/G1')).toBe(1);
    });

    it('[RF-APP-DADOS-006] a write that lands while the list waits or travels is asked for too (DIV-551)', async () => {
      const tracker = createReadYourWrites();
      tracker.record([{ aggregateId: 'wo-1', version: 1 }]);
      const asked: string[] = [];
      const answer = tracker.readMany(() => true, async (versions) => {
        asked.push(versionsParam(versions));
        if (asked.length === 1) throw behind();
        if (asked.length === 2) tracker.record([{ aggregateId: 'wo-1', version: 3 }]);
        return asked.length;
      });
      tracker.record([{ aggregateId: 'wo-2', version: 1 }]);
      await vi.advanceTimersByTimeAsync(1000);
      expect(await answer).toBe(3);
      expect(asked).toEqual(['wo-1:1', 'wo-1:1,wo-2:1', 'wo-2:1,wo-1:3']);
      expect([tracker.minVersion('wo-1'), tracker.minVersion('wo-2')]).toEqual([undefined, undefined]);
    });

    it('[RF-APP-DADOS-006] with nothing written of those kinds, one plain read', async () => {
      const tracker = createReadYourWrites();
      tracker.record([{ aggregateId: 'goal/G1', version: 1 }]);
      const read = vi.fn(async (v: ReadonlyArray<AggregateVersion>) => v.length);
      expect(await tracker.readMany((id) => id.startsWith('workout/'), read)).toBe(0);
      expect(read).toHaveBeenCalledTimes(1);
    });

    it('[RF-APP-DADOS-006] never holds the screen: after the waits, a plain read', async () => {
      const tracker = createReadYourWrites();
      tracker.record([{ aggregateId: 'workout/W1', version: 2 }]);
      const read = vi.fn(async (v: ReadonlyArray<AggregateVersion>) => {
        if (v.length > 0) throw behind();
        return 'whatever';
      });
      const answer = tracker.readMany(() => true, read);
      await vi.advanceTimersByTimeAsync(15_000);
      expect(await answer).toBe('whatever');
      expect(read).toHaveBeenCalledTimes(6);
      expect(tracker.minVersion('workout/W1')).toBeUndefined();
    });

    it('[RF-APP-DADOS-006] carries at most 50 pairs, the newest writes', async () => {
      const tracker = createReadYourWrites();
      tracker.record(Array.from({ length: 60 }, (_, i) => ({ aggregateId: `workout/W${i}`, version: 1 })));
      tracker.record([{ aggregateId: 'workout/W0', version: 2 }]);
      const read = vi.fn(async (v: ReadonlyArray<AggregateVersion>) => v);
      const sent = await tracker.readMany(() => true, read);
      expect(sent).toHaveLength(MAX_VERSIONS_PER_READ);
      expect(sent.at(-1)).toEqual({ aggregateId: 'workout/W0', version: 2 });
      expect(sent[0]!.aggregateId).toBe('workout/W11');
    });
  });

  describe('right after joining a family (DIV-2761)', () => {
    const refusal = (code: string) => new HttpError({ kind: 'http', correlationId: 'c-1', status: 403, problem: { type: `https://my-family-pal.com/errors/${code}`, title: 'Forbidden', status: 403, code } });

    it('[RF-APP-DADOS-006] a service that does not know the family yet is asked again, also by the nutrition reads of the client', async () => {
      const http: HttpClient = { request: () => Promise.reject(new Error('not used')) };
      readYourWritesOf(http).record([{ aggregateId: 'F1', version: 3 }, { aggregateId: 'U1', version: 2 }]);
      for (const tracker of [readYourWritesOf(http), readYourWritesOf(http, 'nutrition')]) {
        const read = vi.fn<() => Promise<string>>().mockRejectedValueOnce(refusal('not-a-family-member')).mockRejectedValueOnce(refusal('not-a-family-member')).mockResolvedValue('goals');
        const answer = tracker.readMany((id) => id.startsWith('goal/'), read);
        await vi.advanceTimersByTimeAsync(3000);
        expect(await answer).toBe('goals');
        expect(read).toHaveBeenCalledTimes(3);
      }
    });

    it('[RF-APP-DADOS-006] the refusal stands after the waits', async () => {
      const tracker = createReadYourWrites();
      tracker.record([{ aggregateId: 'F1', version: 3 }]);
      const answer = expect(tracker.readMany(() => false, () => Promise.reject(refusal('not-a-family-member')))).rejects.toMatchObject({ status: 403 });
      await vi.advanceTimersByTimeAsync(15_000);
      await answer;
    });

    it('[RF-APP-DADOS-006] a refusal that outlived the waits is not waited for again, until the next write of an account or a family', async () => {
      const tracker = createReadYourWrites();
      const refused = vi.fn(() => Promise.reject(refusal('not-a-family-member')));
      const ask = () => expect(tracker.readMany(() => false, refused)).rejects.toMatchObject({ status: 403 });
      tracker.record([{ aggregateId: 'F1', version: 3 }]);
      const first = ask();
      await vi.advanceTimersByTimeAsync(15_000);
      await first;
      refused.mockClear();
      await ask();
      expect(refused).toHaveBeenCalledTimes(1);
      tracker.record([{ aggregateId: 'F1', version: 4 }]);
      const again = ask();
      await vi.advanceTimersByTimeAsync(15_000);
      await again;
      expect(refused.mock.calls.length).toBeGreaterThan(2);
    });

    it('[RF-APP-DADOS-006] the refusal stands at once without a family just joined, a minute later, and when it is another one', async () => {
      const tracker = createReadYourWrites();
      const ask = async (code: string) => {
        const read = vi.fn(() => Promise.reject(refusal(code)));
        await expect(tracker.readMany(() => false, read)).rejects.toMatchObject({ status: 403 });
        expect(read).toHaveBeenCalledTimes(1);
      };
      tracker.record([{ aggregateId: 'goal/G1', version: 1 }]);
      await ask('not-a-family-member');
      tracker.record([{ aggregateId: 'F1', version: 3 }]);
      await ask('dependent-own-data-only');
      await vi.advanceTimersByTimeAsync(JOINING_MS);
      await ask('not-a-family-member');
    });
  });
});
