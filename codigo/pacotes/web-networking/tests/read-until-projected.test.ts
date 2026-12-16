import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readUntilProjected } from '../src/index.ts';

const ready = (answer: string) => answer === 'ready';

describe('readUntilProjected', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('stops at the first projected answer', async () => {
    const read = vi.fn<() => Promise<string>>().mockResolvedValueOnce('missing').mockResolvedValue('ready');
    const result = readUntilProjected(read, ready);
    await vi.advanceTimersByTimeAsync(500);
    expect(await result).toBe('ready');
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('gives the last answer after 2 seconds', async () => {
    const read = vi.fn(async () => 'missing');
    const result = readUntilProjected(read, ready);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await result).toBe('missing');
    expect(read).toHaveBeenCalledTimes(3);
  });

  it('does not repeat a failed read', async () => {
    const read = vi.fn(async () => Promise.reject(new Error('offline')));
    await expect(readUntilProjected(read, ready)).rejects.toThrow('offline');
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('stops waiting when the caller gives up', async () => {
    const controller = new AbortController();
    const read = vi.fn(async () => 'missing');
    const result = readUntilProjected(read, ready, controller.signal);
    const outcome = expect(result).rejects.toThrow('aborted');
    await vi.advanceTimersByTimeAsync(100);
    controller.abort();
    await outcome;
    expect(read).toHaveBeenCalledTimes(1);
  });
});
