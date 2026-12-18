import { describe, expect, it } from 'vitest';
import { HttpError } from '../src/http-error.ts';
import { retryLateMember, retryRead } from '../src/retry.ts';

const refused = (status: number, code: string) => new HttpError({ kind: 'http', status, correlationId: 'c', problem: { type: 'about:blank', title: code, status, code } });

describe('when a failed read is asked again', () => {
  it('asks twice more, and never after a refusal', () => {
    expect([0, 1, 2].map((n) => retryRead(n, refused(503, 'unavailable')))).toEqual([true, true, false]);
    expect(retryRead(0, refused(403, 'not-a-family-member'))).toBe(false);
  });

  it('asks three times more when the service does not know the member yet; other refusals keep the rule', () => {
    expect([0, 1, 2, 3].map((n) => retryLateMember(n, refused(403, 'not-a-family-member')))).toEqual([true, true, true, false]);
    expect(retryLateMember(0, refused(403, 'adult-required'))).toBe(false);
    expect(retryLateMember(1, refused(503, 'unavailable'))).toBe(true);
  });
});
