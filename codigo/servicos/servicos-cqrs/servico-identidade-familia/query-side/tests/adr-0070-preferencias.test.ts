import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// ADR-0070: QRY-GetMyPreferences reads the account owner's preferences from the projection.
describe('ADR-0070 Preferências do membro (leitura)', () => {
  it('[RF-INI-ATALHO-002] [RF-INI-PASSOS-003] [RF-INI-RESUMO-002] devolve só a do próprio usuário, com o momento de cada campo', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMyPreferences', {
      homeShortcuts: { value: ['recipes', 'health/measurements'], updatedAt: '2026-12-08T11:00:00.000Z' },
      firstStepsDismissed: { value: true, updatedAt: '2026-12-08T11:01:00.000Z' },
      notices: [{ key: 'failed-invite:01INVITEANA', dismissed: true, updatedAt: '2026-12-08T11:02:00.000Z' }],
    });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyPreferences')).toEqual({
      homeShortcuts: { value: ['recipes', 'health/measurements'], updatedAt: '2026-12-08T11:00:00.000Z' },
      firstStepsDismissed: { value: true, updatedAt: '2026-12-08T11:01:00.000Z' },
      dismissedNotices: [{ key: 'failed-invite:01INVITEANA', dismissedAt: '2026-12-08T11:02:00.000Z' }],
    });
    // Marina never chose anything: no field, no dismissed notice.
    expect(await h.read(PEOPLE.marina, 'GetMyPreferences')).toEqual({ dismissedNotices: [] });
    const unknown = await h.get({ userId: 'U-NEW', email: '', name: '' }, 'GetMyPreferences');
    expect(unknown.status).toBe(404);
  });

  it('[RF-INI-PAINEL-008] C07 devolve o recorde da sequência, só a quem é dono dele', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeBestStreak: { value: 12, updatedAt: '2026-12-08T11:00:00.000Z' } });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyPreferences')).toEqual({ homeBestStreak: { value: 12, updatedAt: '2026-12-08T11:00:00.000Z' }, dismissedNotices: [] });
    expect(await h.read(PEOPLE.marina, 'GetMyPreferences')).toEqual({ dismissedNotices: [] });
  });

  it('[RF-IDF-MEMBRO-011] C04 [RF-IDF-MEMBRO-012] C02 devolve o idioma e as unidades da conta, com o momento de cada um (ADR-0082)', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    const units = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' };
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMyPreferences', {
      language: { value: 'pt-BR', updatedAt: '2026-12-08T11:00:00.000Z' },
      units: { value: units, updatedAt: '2026-12-08T11:01:00.000Z' },
    });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyPreferences')).toEqual({
      language: { value: 'pt-BR', updatedAt: '2026-12-08T11:00:00.000Z' },
      units: { value: units, updatedAt: '2026-12-08T11:01:00.000Z' },
      dismissedNotices: [],
    });
    expect(await h.read(PEOPLE.marina, 'GetMyPreferences')).toEqual({ dismissedNotices: [] });
  });

  it('[RF-SAU-EXECUCAO-014] C03 devolve o som do fim do descanso escolhido, só a quem é dono da conta', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { restSound: { value: 'low', updatedAt: '2026-12-08T11:00:00.000Z' } });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyPreferences')).toEqual({ restSound: { value: 'low', updatedAt: '2026-12-08T11:00:00.000Z' }, dismissedNotices: [] });
    expect(await h.read(PEOPLE.marina, 'GetMyPreferences')).toEqual({ dismissedNotices: [] });
  });
});
