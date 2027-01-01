import { describe, expect, it } from 'vitest';
import { withoutMember } from '../src/application/member-erasure.ts';

const item = (SK: string, more: object = {}) => ({ PK: 'FAMILY#F1', SK, version: 3, ...more });

describe('[RNF-PRIV-006] what is left of the health of the family without a member (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010)', () => {
  it('what is theirs goes, and what is of somebody else stays', () => {
    expect([item('WORKOUT#W1', { memberId: 'M1' }), item('PROFILE#M1', { memberId: 'M1' }), item('EVENT#E1', { detail: { data: { sourceMemberId: 'M1', targetMemberId: 'M2' } } })].map((i) => withoutMember(i, 'M1'))).toEqual([undefined, undefined, undefined]);
    for (const other of [item('WORKOUT#W2', { memberId: 'M2', copiedFromMemberId: null }), item('WORKOUT#W3', { memberId: 'M2', copiedFromMemberId: 'M3' }), item('EXERCISE#X1', { createdBy: 'M1' })]) expect(withoutMember(other, 'M1')).toBe(other);
  });

  it('a workout copied from them stays as it is, in a new version, without saying whose it was', () => {
    const copy = item('WORKOUT#W2', { memberId: 'M2', name: 'Treino', copiedFrom: 'W1', copiedFromMemberId: 'M1' });
    const left = withoutMember(copy, 'M1');
    expect(left).toEqual({ ...copy, copiedFromMemberId: null, version: 4 });
    expect(withoutMember(left!, 'M1')).toBe(left);
  });
});
