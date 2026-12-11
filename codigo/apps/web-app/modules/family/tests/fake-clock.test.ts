// The dev fake (memory profile) runs on the reference date of the canonical sample data, as on Android and iOS.
import { describe, expect, it } from 'vitest';
import { createFakeState, PROTOTYPE_NOW, prototypeClock } from '../src/adapters/outbound/fake-family-gateway.ts';

describe('prototype clock of the dev fake', () => {
  it('starts on 2026-12-08, so Ana expired on Dec 5 and Pedro is valid until Dec 13', () => {
    const state = createFakeState(prototypeClock());
    expect(state.now().toISOString().slice(0, 10)).toBe('2026-12-08');
    const family = [...state.families.values()][0]!;
    const day = (id: string) => family.invites.find((i) => i.targetMemberId === id)!.expiresAt.slice(0, 10);
    expect(day('m-ana3')).toBe('2026-12-05');
    expect(day('m-pedro2')).toBe('2026-12-13');
  });

  it('keeps running from page load', () => {
    expect(prototypeClock(Date.now() - 60_000)().getTime()).toBeGreaterThanOrEqual(PROTOTYPE_NOW + 60_000);
  });
});
