import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortDate } from '../src/adapters/inbound/ui/format.ts';

afterEach(() => vi.unstubAllEnvs());

describe('shortDate', () => {
  it('writes the day of the person, not the day in UTC', () => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    expect(shortDate('2026-12-03T01:30:00.000Z')).toBe('Dec 2');
    vi.stubEnv('TZ', 'Asia/Tokyo');
    expect(shortDate('2026-12-02T16:00:00.000Z')).toBe('Dec 3');
  });
});
