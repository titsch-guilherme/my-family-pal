import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// RF-SAU-EXECUCAO-014: the rest end sound in the account owner's preferences (CMD-UpdateMyPreferences, ADR-0070).

// Device times before the harness clock (12:00 UTC).
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 8, 11, minutes)).toISOString();

type Result = { preferences: Record<string, { value: unknown; updatedAt: string }>; changedFields: string[] };

describe('RF-SAU-EXECUCAO-014 Som do fim do descanso nas preferências', () => {
  it('[RF-SAU-EXECUCAO-014] C01 Som padrão: sem escolha, as preferências não trazem o campo', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const result = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'pt-BR', updatedAt: at(1) } });
    expect(result.preferences.restSound).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-014] C02 Escolher o som grave: grava na conta e emite UserPreferencesUpdated', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const result = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { restSound: { value: 'low', updatedAt: at(1) } });
    expect(result.changedFields).toEqual(['restSound']);
    expect(result.preferences.restSound).toEqual({ value: 'low', updatedAt: at(1) });
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.UserPreferencesUpdated.v1',
      data: { userId: PEOPLE.guilherme.userId, changedFields: ['restSound'] },
    });
  });

  it('[RF-SAU-EXECUCAO-014] C03 A escolha vale em todos os aparelhos: vale a mais recente', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { restSound: { value: 'low', updatedAt: at(10) } });
    const stale = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { restSound: { value: 'classic', updatedAt: at(5) } });
    expect(stale.changedFields).toEqual([]);
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.restSound?.value).toBe('low');
  });

  it('[RF-SAU-EXECUCAO-014] recusa um som que não existe', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const reply = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', { restSound: { value: 'beep', updatedAt: at(1) } });
    expect(reply.status).toBe(400);
  });
});
