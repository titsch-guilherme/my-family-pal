import { describe, expect, it } from 'vitest';
import { pathOf } from '../src/adapters/inbound/ui/labels.ts';

describe('screen a card opens', () => {
  it('opens the own preferences, and the profile when they are of another person', () => {
    expect(pathOf({ destination: 'family.preferences' })).toBe('/family/preferences');
    expect(pathOf({ destination: 'family.navigation' })).toBe('/settings/navigation');
    expect(pathOf({ destination: 'family.preferences', entityId: 'lia' })).toBe('/family/members/lia');
  });

  it('has no screen for a destination of another platform', () => {
    expect(pathOf({ destination: 'somewhere.else' })).toBeUndefined();
  });
});
