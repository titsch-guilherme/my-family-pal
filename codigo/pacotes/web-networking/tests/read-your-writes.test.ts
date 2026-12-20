// ADR-0078 (DEC-801): the next read of an aggregate a command wrote waits for its version.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError, createReadYourWrites } from '../src/index.ts';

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

  it('[RF-APP-DADOS-006] any other error is not waited on', async () => {
    const tracker = createReadYourWrites();
    tracker.record([{ aggregateId: 'F1', version: 2 }]);
    const refused = new HttpError({ kind: 'http', correlationId: 'c-2', status: 403, problem: { type: 'x', title: 'Forbidden', status: 403, code: 'not-a-family-member' } });
    await expect(tracker.read('F1', async () => Promise.reject(refused))).rejects.toBe(refused);
    expect(tracker.minVersion('F1')).toBe(2);
  });
});
