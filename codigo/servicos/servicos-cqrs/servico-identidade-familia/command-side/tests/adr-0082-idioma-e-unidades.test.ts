import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// ADR-0082: app language and units of measure in the account owner's preferences (CMD-UpdateMyPreferences).

// Device times before the harness clock (12:00 UTC).
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 8, 11, minutes)).toISOString();

const INTERNATIONAL = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'metric' } as const;
const CUSTOM = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' } as const;

type Result = { preferences: Record<string, { value: unknown; updatedAt: string }>; changedFields: string[] };

describe('ADR-0082 Idioma e unidades nas preferências', () => {
  it('[RF-IDF-MEMBRO-011] C02 grava o idioma na conta e emite UserPreferencesUpdated com o campo', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const result = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'pt-BR', updatedAt: at(1) } });
    expect(result.changedFields).toEqual(['language']);
    expect(result.preferences.language).toEqual({ value: 'pt-BR', updatedAt: at(1) });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.language?.value).toBe('pt-BR');
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.UserPreferencesUpdated.v1',
      data: { userId: PEOPLE.guilherme.userId, changedFields: ['language'] },
    });
  });

  it('[RF-IDF-MEMBRO-011] C05 null volta ao idioma do sistema', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'en-US', updatedAt: at(1) } });
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: null, updatedAt: at(2) } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.language?.value).toBeNull();
  });

  it('[RF-IDF-MEMBRO-011] C04 vale a mais recente: a escolha antiga de outro aparelho não muda o idioma', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'pt-BR', updatedAt: at(10) } });
    const stale = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'en-US', updatedAt: at(5) } });
    expect(stale.changedFields).toEqual([]);
    expect(stale.preferences.language?.value).toBe('pt-BR');
  });

  it('[RF-IDF-MEMBRO-012] C02 C03 grava as unidades como um campo só e o modo simples troca os quatro grupos juntos', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { units: { value: CUSTOM, updatedAt: at(1) } });
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.units?.value).toEqual(CUSTOM);
    // Another device had a simple choice from before: it does not mix with the newer custom one.
    const stale = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { units: { value: INTERNATIONAL, updatedAt: at(0) } });
    expect(stale.changedFields).toEqual([]);
    expect(stale.preferences.units?.value).toEqual(CUSTOM);
    const simple = await h.ok<Result>(PEOPLE.guilherme, 'UpdateMyPreferences', { units: { value: INTERNATIONAL, updatedAt: at(2) } });
    expect(simple.changedFields).toEqual(['units']);
    expect(simple.preferences.units?.value).toEqual(INTERNATIONAL);
  });

  it('[RF-IDF-MEMBRO-012] C01 null volta ao padrão do idioma; idioma e unidades não mexem nos outros campos', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { homeShortcuts: { value: ['recipes'], updatedAt: at(1) } });
    await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', {
      units: { value: null, updatedAt: at(2) },
      language: { value: 'en-US', updatedAt: at(2) },
    });
    const stored = (await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences;
    expect(stored?.units?.value).toBeNull();
    expect(stored?.homeShortcuts?.value).toEqual(['recipes']);
  });

  it('[RF-IDF-MEMBRO-011] [RF-IDF-MEMBRO-012] recusa idioma fora da lista e unidade incompleta ou desconhecida', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const lang = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', { language: { value: 'es-ES', updatedAt: at(1) } });
    expect(lang.status).toBe(400);
    const partial = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {
      units: { value: { bodyWeight: 'lb' }, updatedAt: at(1) },
    });
    expect(partial.status).toBe(400);
    const unknown = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {
      units: { value: { ...INTERNATIONAL, food: 'imperial' }, updatedAt: at(1) },
    });
    expect(unknown.status).toBe(400);
  });

  it('[RF-IDF-MEMBRO-011] C08 [RF-IDF-MEMBRO-012] C07 o assistente muda as preferências de quem conversa, e só as dele', async () => {
    const h = await makeHarness();
    await h.familyWithMembers();
    const result = await h.ok<Result>({ ...PEOPLE.guilherme, type: 'assistant' }, 'UpdateMyPreferences', {
      units: { value: CUSTOM, updatedAt: at(1) },
    });
    expect(result.changedFields).toEqual(['units']);
    expect((await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences?.units?.value).toEqual(CUSTOM);
    expect((await h.repo.getUser(PEOPLE.marina.userId))?.preferences).toBeUndefined();
  });

  it('[RF-IDF-MEMBRO-011] C07 o dependente com conta vinculada escolhe o próprio idioma', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    await h.ok(PEOPLE.lia, 'UpdateMyPreferences', { language: { value: 'en-US', updatedAt: at(1) } });
    expect((await h.repo.getUser(PEOPLE.lia.userId))?.preferences?.language?.value).toBe('en-US');
  });
});
