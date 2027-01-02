// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deadlineInline, momentInline, pathOf } from '../src/adapters/inbound/ui/labels.ts';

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

describe('a moment in the middle of a sentence (DIV-2851)', () => {
  const now = new Date('2026-12-08T15:40:00Z');
  beforeEach(() => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    document.documentElement.lang = 'pt-BR';
  });
  afterEach(() => void vi.unstubAllEnvs());

  it('says the day of a deadline', () => {
    const at = (day: number) => deadlineInline(`2026-12-${String(day).padStart(2, '0')}T15:38:00Z`, now);
    expect([8, 9, 10].map(at)).toEqual(['hoje, 12:38', 'amanhã, 12:38', '10 dez']);
  });

  it('does not say that what already happened is of tomorrow, when the clock of the service is ahead', () => {
    expect(momentInline('2026-12-09T03:00:00Z', new Date('2026-12-09T02:59:50Z'))).toBe('hoje, 00:00');
    expect(momentInline('2026-12-07T15:38:00Z', now)).toBe('ontem, 12:38');
  });
});
