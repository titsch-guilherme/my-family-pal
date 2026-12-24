import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// The best streak of the Home in the account owner's preferences (RN-INI-PAINEL-009, INI-P-21).

// Device times before the harness clock (12:00 UTC).
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 8, 11, minutes)).toISOString();
type Result = { preferences: Record<string, { value: unknown; updatedAt: string }>; changedFields: string[] };

describe('[RF-INI-PAINEL-008] recorde da sequência', () => {
  it('[RF-INI-PAINEL-008] C07 the largest stays: a smaller one sent later by another device changes nothing', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const streak = (value: number, minutes: number) => h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { homeBestStreak: { value, updatedAt: at(minutes) } });
    expect((await streak(12, 1)).changedFields).toEqual(['homeBestStreak']);
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.UserPreferencesUpdated.v1', data: { changedFields: ['homeBestStreak'] } });
    const events = h.repo.outbox.length;
    for (const value of [9, 12]) {
      expect(await streak(value, 5)).toMatchObject({ changedFields: [], preferences: { homeBestStreak: { value: 12, updatedAt: at(1) } } });
    }
    expect(h.repo.outbox).toHaveLength(events);
  });

  it('[RF-INI-PAINEL-008] C07 a larger one wins even when its device recorded it earlier, and leaves the other fields alone', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeBestStreak: { value: 9, updatedAt: at(10) }, language: { value: 'pt-BR', updatedAt: at(10) } });
    const { preferences } = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { homeBestStreak: { value: 12, updatedAt: at(2) } });
    expect(preferences).toMatchObject({ homeBestStreak: { value: 12 }, language: { value: 'pt-BR' } });
  });

  it('[RF-INI-PAINEL-008] only whole days, from 1 on', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    for (const value of [0, -1, 1.5, null]) {
      expect((await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', { homeBestStreak: { value, updatedAt: at(1) } })).status, String(value)).toBe(400);
    }
  });
});
