import { describe, expect, it } from 'vitest';
import { DESTINATIONS } from '../../../../../pacotes/web-navigation/src/destinations.ts';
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

  describe('destinos que o app do celular não conhece (DEC-1268, DIV-1269)', () => {
    const phone = { clientId: 'android-client' };
    const iphone = { clientId: 'ios-client' };
    const saved = async (stored: Record<string, readonly string[] | null>, sent: Record<string, readonly string[] | null>, extra: object = phone) => {
      const h = await makeHarness();
      await h.register(PEOPLE.guilherme);
      const body = (lists: typeof stored, minute: number) => Object.fromEntries(Object.entries(lists).map(([field, value]) => [field, { value, updatedAt: at(minute) }]));
      if (Object.keys(stored).length > 0) await h.ok(PEOPLE.guilherme, 'UpdateMyPreferences', body(stored, 1));
      const { preferences } = await h.ok<{ preferences: Record<string, { value: unknown }> }>(PEOPLE.guilherme, 'UpdateMyPreferences', body(sent, 2), extra);
      const kept = (await h.repo.getUser(PEOPLE.guilherme.userId))?.preferences;
      expect(preferences.homeShortcuts?.value).toEqual(kept?.homeShortcuts?.value);
      return { homeShortcuts: kept?.homeShortcuts?.value, navigationOrder: kept?.navigationOrder?.value };
    };

    it('[RF-INI-ATALHO-002] salvar os atalhos no celular mantém Tarefas e Calendário, cada um no seu lugar', async () => {
      const { homeShortcuts } = await saved({ homeShortcuts: ['tasks', 'nutrition/recipes', 'calendar'] }, { homeShortcuts: ['nutrition/recipes', 'health/goals'] });
      expect(homeShortcuts).toEqual(['tasks', 'nutrition/recipes', 'calendar', 'health/goals']);
    });

    it('[RF-INI-ATALHO-002] o que a pessoa acabou de escolher no celular vem antes, no limite de quatro', async () => {
      const four = ['nutrition/recipes', 'health/goals', 'assistant', 'family'];
      expect((await saved({ homeShortcuts: ['tasks', 'calendar'] }, { homeShortcuts: four })).homeShortcuts).toEqual(four);
      expect((await saved({ homeShortcuts: ['tasks', 'calendar'] }, { homeShortcuts: four.slice(0, 3) })).homeShortcuts).toEqual(['tasks', ...four.slice(0, 3)]);
    });

    it('[RF-INI-ATALHO-002] tirar todos os do celular deixa os que ele não mostra', async () => {
      expect((await saved({ homeShortcuts: ['nutrition/recipes', 'tasks'] }, { homeShortcuts: [] })).homeShortcuts).toEqual(['tasks']);
    });

    it('[RF-INI-ATALHO-002] o Assistente fica onde o app não o mostra, e sai onde mostra', async () => {
      const [stored, sent] = [{ homeShortcuts: ['assistant', 'tasks', 'nutrition/recipes'] }, { homeShortcuts: ['nutrition/recipes', 'health/goals'] }];
      expect((await saved(stored, sent, iphone)).homeShortcuts).toEqual(['assistant', 'tasks', 'nutrition/recipes', 'health/goals']);
      expect((await saved(stored, sent)).homeShortcuts).toEqual(['nutrition/recipes', 'tasks', 'health/goals']);
    });

    it('[RF-INI-ATALHO-003] o primeiro atalho salvo no celular não tira do web os padrão que o celular não mostra', async () => {
      const first = { homeShortcuts: ['nutrition/recipes'] };
      for (const never of [{}, { homeShortcuts: null }]) {
        expect((await saved(never, first, iphone)).homeShortcuts).toEqual(['nutrition/recipes', 'tasks', 'calendar']);
      }
      // In the bar of the web-app, Tarefas was not a shortcut.
      expect((await saved({ navigationOrder: ['tasks', 'nutrition'] }, first, iphone)).homeShortcuts).toEqual(['assistant', 'nutrition/recipes', 'calendar']);
    });

    it('[RF-APP-NAV-010] a primeira ordem salva no celular não muda o lugar dos que ele não mostra', async () => {
      expect((await saved({}, { navigationOrder: ['health', 'nutrition', 'family'] }, iphone)).navigationOrder).toEqual(['health', 'nutrition', 'assistant', 'family', 'tasks', 'calendar']);
    });

    it('a ordem padrão do serviço é a do web-app', async () => {
      const { navigationOrder } = await saved({}, { navigationOrder: ['nutrition', 'health', 'family'] }, iphone);
      expect(navigationOrder).toEqual(DESTINATIONS.map((d) => d.id).filter((id) => id !== 'home'));
    });

    it('[RF-INI-ATALHO-003] restaurar o padrão no celular vale para todos os aparelhos', async () => {
      expect((await saved({ homeShortcuts: ['tasks'] }, { homeShortcuts: null })).homeShortcuts).toBeNull();
    });

    it('[RF-INI-ATALHO-002] no web e pelo assistente, tirar Tarefas tira mesmo', async () => {
      const [stored, sent] = [{ homeShortcuts: ['tasks', 'family'] }, { homeShortcuts: ['family'] }];
      expect((await saved(stored, sent, {})).homeShortcuts).toEqual(['family']);
      expect((await saved(stored, sent, { ...phone, headers: { 'x-conversation-id': '01CONVERSA' } })).homeShortcuts).toEqual(['family']);
    });

    it('[RF-APP-NAV-010] a ordem salva no celular mantém o lugar de Tarefas e Calendário', async () => {
      const stored = { navigationOrder: ['tasks', 'nutrition', 'calendar', 'health', 'assistant', 'family'] };
      const moved = ['health', 'nutrition', 'assistant', 'family'];
      const expected = ['tasks', 'health', 'calendar', 'nutrition', 'assistant', 'family'];
      expect((await saved(stored, { navigationOrder: moved })).navigationOrder).toEqual(expected);
      expect((await saved(stored, { navigationOrder: ['home', ...moved] })).navigationOrder).toEqual(['home', ...expected]);
    });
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

  it('recusa mais de 4 atalhos, corpo vazio e conta sem cadastro', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const tooMany = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {
      homeShortcuts: { value: ['a', 'b', 'c', 'd', 'e'], updatedAt: at(1) },
    });
    expect(tooMany.status).toBe(400);
    expect((await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', {})).status).toBe(400);
    const unregistered = await h.send(PEOPLE.outsider, 'UpdateMyPreferences', { firstStepsDismissed: { value: true, updatedAt: at(1) } });
    expect(unregistered.status).toBe(409);
    expect(unregistered.body.code).toBe('account-not-registered');
  });
});
