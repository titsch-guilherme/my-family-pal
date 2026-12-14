import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// ADR-0070: the account owner's preferences (CMD-UpdateMyPreferences). Cases cite the RFs whose rules they serve.

// Device times before the harness clock (12:00 UTC): later than now + 5 min is treated as now.
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 8, 11, minutes)).toISOString();

describe('ADR-0070 Preferências do membro', () => {
  it('[RF-INI-ATALHO-002] [RF-APP-NAV-010] grava atalhos e ordem e emite UserPreferencesUpdated', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const result = await h.ok<{ preferences: Record<string, unknown>; changedFields: string[] }>(PEOPLE.guilherme, 'UpdateMyPreferences', {
      homeShortcuts: { value: ['recipes', 'health/measurements'], updatedAt: at(1) },
      navigationOrder: { value: ['menu', 'health', 'family', 'assistant'], updatedAt: at(1) },
    });
    expect(result.changedFields).toEqual(['navigationOrder', 'homeShortcuts']);
    expect(result.preferences).toMatchObject({ homeShortcuts: { value: ['recipes', 'health/measurements'] } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.homeShortcuts?.value).toEqual(['recipes', 'health/measurements']);
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.UserPreferencesUpdated.v1',
      data: { userId: PEOPLE.guilherme.userId, changedFields: ['navigationOrder', 'homeShortcuts'] },
    });
  });

  it('[RF-INI-ATALHO-002] vale a mais recente por campo: a escrita antiga de outro aparelho não muda nada', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: ['recipes'], updatedAt: at(10) } });
    const events = h.repo.outbox.length;
    const stale = await h.ok<{ preferences: { homeShortcuts: { value: string[] } }; changedFields: string[] }>(
      PEOPLE.guilherme,
      'UpdateMyPreferences',
      { homeShortcuts: { value: ['menu'], updatedAt: at(5) }, firstStepsDismissed: { value: true, updatedAt: at(5) } },
    );
    expect(stale.changedFields).toEqual(['firstStepsDismissed']);
    expect(stale.preferences.homeShortcuts.value).toEqual(['recipes']);
    expect(h.repo.outbox.length).toBe(events + 1);
  });

  it('[RF-INI-ATALHO-003] null volta ao padrão e lista vazia é "nenhum atalho"', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: [], updatedAt: at(1) } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.homeShortcuts?.value).toEqual([]);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: null, updatedAt: at(2) }, navigationOrder: { value: null, updatedAt: at(2) } });
    const stored = (await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences;
    expect(stored?.homeShortcuts?.value).toBeNull();
    expect(stored?.navigationOrder?.value).toBeNull();
  });

  it('[RF-INI-RESUMO-002] dispensa por item: duas dispensas de aparelhos diferentes não se anulam', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { notices: [{ key: 'failed-invite:01INVITEANA', dismissed: true, updatedAt: at(1) }] });
    const result = await h.ok<{ preferences: { dismissedNotices: { key: string }[] } }>(PEOPLE.guilherme, 'UpdateMyPreferences', {
      notices: [{ key: 'no-menu:2026-12-14', dismissed: true, updatedAt: at(2) }],
    });
    expect(result.preferences.dismissedNotices.map((n) => n.key)).toEqual(['no-menu:2026-12-14', 'failed-invite:01INVITEANA']);
    const undone = await h.ok<{ preferences: { dismissedNotices: { key: string }[] } }>(PEOPLE.guilherme, 'UpdateMyPreferences', {
      notices: [{ key: 'no-menu:2026-12-14', dismissed: false, updatedAt: at(3) }],
    });
    expect(undone.preferences.dismissedNotices.map((n) => n.key)).toEqual(['failed-invite:01INVITEANA']);
  });

  it('[RF-INI-PASSOS-003] dispensar os primeiros passos é da própria conta e não muda a de outro membro', async () => {
    const h = await makeHarness();
    await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { firstStepsDismissed: { value: true, updatedAt: at(1) } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.firstStepsDismissed?.value).toBe(true);
    expect((await h.repo.getUser(PEOPLE.marina.userId))?.preferences).toBeUndefined();
  });

  it('um relógio adiantado do aparelho não trava o campo', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: ['recipes'], updatedAt: '2030-01-01T00:00:00.000Z' } });
    h.clock.current = new Date(Date.UTC(2026, 11, 8, 13));
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: ['menu'], updatedAt: '2026-12-08T12:30:00.000Z' } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.homeShortcuts?.value).toEqual(['menu']);
  });

  it('recusa mais de 4 atalhos, corpo vazio, o assistente e conta sem cadastro', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const tooMany = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {
      homeShortcuts: { value: ['a', 'b', 'c', 'd', 'e'], updatedAt: at(1) },
    });
    expect(tooMany.status).toBe(400);
    expect((await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {})).status).toBe(400);
    const assistant = await h.send({ ...PEOPLE.guilherme, type: 'assistant' }, 'UpdateMyPreferences', {
      firstStepsDismissed: { value: true, updatedAt: at(1) },
    });
    expect(assistant.status).toBe(403);
    const unregistered = await h.send(PEOPLE.outsider, 'UpdateMyPreferences', { firstStepsDismissed: { value: true, updatedAt: at(1) } });
    expect(unregistered.status).toBe(409);
    expect(unregistered.body.code).toBe('account-not-registered');
  });
});
