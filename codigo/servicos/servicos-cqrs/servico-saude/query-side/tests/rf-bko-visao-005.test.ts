// The reveal of the operators in this service (RF-BKO-VISAO-005), and what stays unread without it (RF-BKO-VISAO-004).
import { describe, expect, it, vi } from 'vitest';
import { createMemberDataQuery } from '../src/application/member-data.ts';
import { isOpen, revealOf } from '../src/domain/reveal.ts';
import { FAMILY, NOW, THEO, makeHarness } from './helpers.ts';

describe('reveal of the sensitive data', () => {
  const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
  const reveal = revealOf(FAMILY, { memberId: THEO, operatorId: 'bia', revealedUntil: at(30).toISOString() });

  it('[RF-BKO-VISAO-005] C01 C02 is good for one operator, one member and 30 minutes', () => {
    expect(reveal).toEqual({ familyId: FAMILY, memberId: THEO, operatorId: 'bia', revealedUntil: at(30).toISOString() });
    expect(isOpen(reveal, { operatorId: 'bia', mayReveal: true }, at(29))).toBe(true);
    expect(isOpen(reveal, { operatorId: 'bia', mayReveal: true }, at(30))).toBe(false);
    expect(isOpen(reveal, { operatorId: 'rafa', mayReveal: true }, NOW)).toBe(false);
    expect(isOpen(reveal, { operatorId: 'bia', mayReveal: false }, NOW)).toBe(false);
    expect(isOpen(undefined, { operatorId: 'bia', mayReveal: true }, NOW)).toBe(false);
  });

  it('ignores an event that does not say who, whom or until when', () => {
    expect(revealOf(FAMILY, { memberId: THEO, operatorId: 'bia' })).toBeUndefined();
    expect(revealOf(FAMILY, { memberId: THEO, operatorId: 'bia', revealedUntil: 'soon' })).toBeUndefined();
  });

  it('[RF-BKO-VISAO-004] C02 does not even read the hidden data, and says how to reveal it', async () => {
    const { read } = await makeHarness();
    const list = vi.spyOn(read, 'list');
    const sessions = vi.spyOn(read, 'listSessionHeaders');
    const query = createMemberDataQuery(read, { now: () => NOW });
    const { items } = await query({ familyId: FAMILY, memberId: 'marina', viewer: { operatorId: 'bia', mayReveal: true }, timeZone: 'America/Sao_Paulo' });
    expect(items).toHaveLength(6);
    for (const { value } of items) expect(value).toEqual({ hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId: 'marina' } });
    expect([list.mock.calls, sessions.mock.calls]).toEqual([[], []]);
  });
});
