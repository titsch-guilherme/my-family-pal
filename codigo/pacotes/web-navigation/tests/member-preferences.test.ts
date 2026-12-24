import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyUpdate,
  configureMemberPreferences,
  getMemberPreferences,
  refreshMemberPreferences,
  retryMemberPreferences,
  updateMemberPreferences,
  type MemberPreferences,
  type PreferencesBackend,
  type PreferencesUpdate,
} from '../src/index.ts';

const at = (m: number) => new Date(Date.UTC(2026, 11, 8, 12, m));
const tick = () => new Promise((r) => setTimeout(r, 0));

const fakeBackend = (remote = { dismissedNotices: [] as { key: string; dismissedAt: string }[] }) => {
  const saved: PreferencesUpdate[] = [];
  let online = true;
  const backend: PreferencesBackend = {
    load: async () => remote,
    save: async (u) => {
      if (!online) throw new Error('offline');
      saved.push(u);
    },
  };
  return { backend, saved, setOnline: (v: boolean) => (online = v) };
};

afterEach(() => configureMemberPreferences(null));

describe('ADR-0070 preferências do membro no web-app', () => {
  it('[RF-INI-ATALHO-002] a escolha vale na hora e é enviada ao serviço', async () => {
    const f = fakeBackend();
    configureMemberPreferences(f.backend, { now: () => at(1) });
    await tick();
    updateMemberPreferences({ homeShortcuts: ['nutrition/recipes', 'health/measurements'] });
    expect(getMemberPreferences().preferences.homeShortcuts?.value).toEqual(['nutrition/recipes', 'health/measurements']);
    await tick();
    expect(f.saved).toEqual([{ homeShortcuts: { value: ['nutrition/recipes', 'health/measurements'], updatedAt: at(1).toISOString() } }]);
    expect(getMemberPreferences().pending).toBe(false);
  });

  it('[RF-INI-RESUMO-007] C04 sem conexão a dispensa vale na aba e é enviada quando a conexão volta', async () => {
    const f = fakeBackend();
    configureMemberPreferences(f.backend, { now: () => at(2) });
    await tick();
    f.setOnline(false);
    updateMemberPreferences({ dismissNotice: 'failed-invite:01ANA' });
    await tick();
    expect(getMemberPreferences().preferences.dismissedNotices.map((n) => n.key)).toEqual(['failed-invite:01ANA']);
    expect(getMemberPreferences().pending).toBe(true);
    f.setOnline(true);
    await retryMemberPreferences();
    expect(f.saved.at(-1)?.notices).toEqual([{ key: 'failed-invite:01ANA', dismissed: true, updatedAt: at(2).toISOString() }]);
    expect(getMemberPreferences().pending).toBe(false);
  });

  it('[RF-APP-DADOS-005] C01 Preferência sem conexão: a ordem e o aviso dispensado valem na hora e vão ao serviço quando a conexão volta', async () => {
    const f = fakeBackend();
    configureMemberPreferences(f.backend, { now: () => at(2) });
    await tick();
    f.setOnline(false);
    updateMemberPreferences({ navigationOrder: ['home', 'assistant', 'nutrition', 'health', 'family'] });
    updateMemberPreferences({ dismissNotice: 'failed-invite:01ANA' });
    await tick();
    expect(getMemberPreferences().preferences.navigationOrder?.value?.[1]).toBe('assistant');
    expect(getMemberPreferences().preferences.dismissedNotices.map((n) => n.key)).toEqual(['failed-invite:01ANA']);
    expect(f.saved).toEqual([]);
    f.setOnline(true);
    await retryMemberPreferences();
    expect(f.saved).toEqual([
      {
        navigationOrder: { value: ['home', 'assistant', 'nutrition', 'health', 'family'], updatedAt: at(2).toISOString() },
        notices: [{ key: 'failed-invite:01ANA', dismissed: true, updatedAt: at(2).toISOString() }],
      },
    ]);
    expect(getMemberPreferences().pending).toBe(false);
  });

  it('[RF-APP-DADOS-005] C02 Conflito de preferência entre aparelhos: vale a mudança mais recente, não a que chegou por último', async () => {
    // The service of the two devices, with its rule: per field, the latest change wins.
    let remote: MemberPreferences = { dismissedNotices: [] };
    let online = true;
    const phone: PreferencesBackend = {
      load: async () => remote,
      save: async (update) => {
        if (!online) throw new Error('offline');
        remote = applyUpdate(remote, update);
      },
    };
    configureMemberPreferences(phone, { now: () => at(3) });
    await tick();
    online = false;
    updateMemberPreferences({ navigationOrder: ['home', 'health'] }); // 12:03, on the phone, without a connection
    await tick();
    remote = applyUpdate(remote, { navigationOrder: { value: ['home', 'family'], updatedAt: at(7).toISOString() } }); // 12:07, on the computer
    online = true;
    await retryMemberPreferences();
    await refreshMemberPreferences();
    expect(remote.navigationOrder?.value).toEqual(['home', 'family']);
    expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(['home', 'family']);
  });

  it('[RF-INI-PASSOS-003] vale a mais recente por campo ao ler o serviço', async () => {
    const remote = {
      firstStepsDismissed: { value: true, updatedAt: at(5).toISOString() },
      homeShortcuts: { value: ['assistant'], updatedAt: at(1).toISOString() },
      dismissedNotices: [],
    };
    const f = fakeBackend(remote);
    const load = vi.spyOn(f.backend, 'load');
    configureMemberPreferences(f.backend, { now: () => at(3) });
    updateMemberPreferences({ homeShortcuts: ['family'] });
    await tick();
    await tick();
    expect(load).toHaveBeenCalled();
    const p = getMemberPreferences().preferences;
    expect(p.firstStepsDismissed?.value).toBe(true);
    expect(p.homeShortcuts?.value).toEqual(['family']);
  });

  it('desfazer uma dispensa mais antiga não apaga uma dispensa mais nova', () => {
    const base = { dismissedNotices: [{ key: 'no-menu:2026-12-14', dismissedAt: at(5).toISOString() }] };
    const next = applyUpdate(base, { notices: [{ key: 'no-menu:2026-12-14', dismissed: false, updatedAt: at(4).toISOString() }] });
    expect(next.dismissedNotices).toHaveLength(1);
  });

  it('sair da conta esquece as preferências', async () => {
    const f = fakeBackend();
    configureMemberPreferences(f.backend, { now: () => at(1) });
    updateMemberPreferences({ firstStepsDismissed: true });
    configureMemberPreferences(null);
    expect(getMemberPreferences().preferences).toEqual({ dismissedNotices: [] });
  });

  it('[RF-INI-RESUMO-002] C05 um aviso dispensado durante o envio não volta com a leitura do serviço', async () => {
    let release: () => void = () => undefined;
    const backend: PreferencesBackend = {
      load: async () => ({ dismissedNotices: [] }),
      save: () => new Promise<void>((r) => (release = r)),
    };
    configureMemberPreferences(backend, { now: () => at(5) });
    await tick();
    updateMemberPreferences({ dismissNotice: 'failed-invite:I-ANA' });
    await tick();
    await refreshMemberPreferences(); // the service does not have it yet
    expect(getMemberPreferences().preferences.dismissedNotices.map((n) => n.key)).toEqual(['failed-invite:I-ANA']);
    release();
    await tick();
  });

  it('[RF-APP-NAV-010] C08 ao trocar de conta, o que esperava envio não vai com a sessão da outra', async () => {
    const a = fakeBackend();
    const b = fakeBackend();
    configureMemberPreferences(a.backend, { now: () => at(6) });
    await tick();
    a.setOnline(false);
    updateMemberPreferences({ homeShortcuts: ['assistant'] });
    await tick();
    configureMemberPreferences(b.backend); // straight to another account
    await tick();
    await retryMemberPreferences();
    expect(b.saved).toEqual([]);
    expect(getMemberPreferences().preferences.homeShortcuts).toBeUndefined();
  });

  describe('mudança ainda não aceita pelo serviço fica no aparelho (RF-APP-NAV-010 C01)', () => {
    const memoryStorage = () => {
      const data = new Map<string, string>();
      return {
        data,
        getItem: (k: string) => data.get(k) ?? null,
        setItem: (k: string, v: string) => void data.set(k, v),
        removeItem: (k: string) => void data.delete(k),
      };
    };

    it('[RF-APP-NAV-010] C01 recarregar logo depois de salvar mantém a nova ordem e a reenvia', async () => {
      const storage = memoryStorage();
      // The service has not answered yet when the page reloads.
      const slow: PreferencesBackend = { load: async () => ({ dismissedNotices: [] }), save: () => new Promise<void>(() => undefined) };
      configureMemberPreferences(slow, { now: () => at(3), member: 'u-1', storage });
      await tick();
      updateMemberPreferences({ navigationOrder: ['home', 'family', 'health'] });
      expect(storage.data.has('mfp.preferences.pending.u-1')).toBe(true);
      // The reloaded page: a new connection for the same member reads what waited on the device.
      const f = fakeBackend();
      configureMemberPreferences(f.backend, { member: 'u-1', storage });
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(['home', 'family', 'health']);
      await tick();
      await tick();
      expect(f.saved.at(-1)?.navigationOrder?.value).toEqual(['home', 'family', 'health']);
      expect(storage.data.has('mfp.preferences.pending.u-1')).toBe(false);
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(['home', 'family', 'health']);
    });

    it('[RF-APP-NAV-010] C01 recarregar logo depois de o serviço aceitar mantém a nova ordem até a leitura do serviço mostrá-la', async () => {
      const storage = memoryStorage();
      const order = ['home', 'assistant', 'nutrition', 'health', 'family'];
      // The service accepted the change, but its read model has not caught up yet.
      let remote: MemberPreferences = { dismissedNotices: [] };
      const lagging: PreferencesBackend = { load: async () => remote, save: async () => undefined };
      configureMemberPreferences(lagging, { now: () => at(5), member: 'u-1', storage });
      await tick();
      updateMemberPreferences({ navigationOrder: order });
      await tick();
      expect(getMemberPreferences().pending).toBe(false);
      expect(storage.data.has('mfp.preferences.pending.u-1')).toBe(false);
      // The reloaded page reads the service before its read model has the change.
      configureMemberPreferences(null);
      storage.setItem('mfp.preferences.sent.u-1', JSON.stringify({ navigationOrder: { value: order, updatedAt: at(5).toISOString() } }));
      configureMemberPreferences({ ...lagging }, { member: 'u-1', storage });
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(order);
      await tick();
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(order);
      expect(storage.data.has('mfp.preferences.sent.u-1')).toBe(true);
      // Once the read shows the change, the device forgets it.
      remote = { navigationOrder: { value: order, updatedAt: at(5).toISOString() }, dismissedNotices: [] };
      await refreshMemberPreferences();
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(order);
      expect(storage.data.has('mfp.preferences.sent.u-1')).toBe(false);
    });

    it('[RF-APP-NAV-010] C01 a ordem aceita fica no aparelho sem recarregar, e uma mudança mais nova de outro aparelho vence', async () => {
      const storage = memoryStorage();
      let remote: MemberPreferences = { dismissedNotices: [] };
      const backend: PreferencesBackend = { load: async () => remote, save: async () => undefined };
      configureMemberPreferences(backend, { now: () => at(5), member: 'u-1', storage });
      await tick();
      updateMemberPreferences({ navigationOrder: ['home', 'health'] });
      await tick();
      expect(JSON.parse(storage.data.get('mfp.preferences.sent.u-1') ?? '{}').navigationOrder.value).toEqual(['home', 'health']);
      remote = { navigationOrder: { value: ['home', 'family'], updatedAt: at(9).toISOString() }, dismissedNotices: [] };
      await refreshMemberPreferences();
      expect(getMemberPreferences().preferences.navigationOrder?.value).toEqual(['home', 'family']);
      expect(storage.data.has('mfp.preferences.sent.u-1')).toBe(false);
    });

    it('[RF-APP-NAV-010] C01 sair da conta apaga do aparelho o que não foi enviado', async () => {
      const storage = memoryStorage();
      const f = fakeBackend();
      f.setOnline(false);
      configureMemberPreferences(f.backend, { now: () => at(3), member: 'u-1', storage });
      await tick();
      updateMemberPreferences({ navigationOrder: ['home', 'health'] });
      configureMemberPreferences(null);
      expect(storage.data.size).toBe(0);
    });

    it('[RF-APP-NAV-010] C01 a mudança fica guardada até o serviço aceitar, só para o mesmo membro', async () => {
      const storage = memoryStorage();
      const f = fakeBackend();
      f.setOnline(false);
      configureMemberPreferences(f.backend, { now: () => at(4), member: 'u-1', storage });
      await tick();
      updateMemberPreferences({ navigationOrder: ['home', 'health'] });
      await tick();
      expect(JSON.parse(storage.data.get('mfp.preferences.pending.u-1') ?? '{}').navigationOrder.value).toEqual(['home', 'health']);
      // Another member on the same device does not see it.
      const other = fakeBackend();
      configureMemberPreferences(other.backend, { member: 'u-2', storage });
      expect(getMemberPreferences().preferences.navigationOrder).toBeUndefined();
      await tick();
      expect(other.saved).toEqual([]);
    });

    it('[RF-APP-NAV-010] C01 falha do serviço com conexão é reenviada sozinha, esperando mais a cada vez', async () => {
      vi.useFakeTimers();
      try {
        let failures = 2;
        const saved: PreferencesUpdate[] = [];
        const flaky: PreferencesBackend = {
          load: async () => ({ dismissedNotices: [] }),
          save: async (u) => {
            if (failures-- > 0) throw new Error('503');
            saved.push(u);
          },
        };
        configureMemberPreferences(flaky, { now: () => at(6), member: 'u-1', storage: memoryStorage() });
        await vi.advanceTimersByTimeAsync(0);
        updateMemberPreferences({ navigationOrder: ['home', 'family'] });
        await vi.advanceTimersByTimeAsync(0);
        expect(saved).toEqual([]);
        await vi.advanceTimersByTimeAsync(2_000); // first retry, fails again
        expect(saved).toEqual([]);
        await vi.advanceTimersByTimeAsync(4_000); // second retry waits twice as long
        expect(saved.at(-1)?.navigationOrder?.value).toEqual(['home', 'family']);
        expect(getMemberPreferences().pending).toBe(false);
      } finally {
        configureMemberPreferences(null);
        vi.useRealTimers();
      }
    });
  });
});

describe('RF-INI-PAINEL-008 recorde da sequência nas preferências', () => {
  const streak = (value: number, minute: number) => ({ homeBestStreak: { value, updatedAt: at(minute).toISOString() } });

  it('[RF-INI-PAINEL-008] C07 O recorde é o maior entre os aparelhos, não o mais recente', () => {
    const none: MemberPreferences = { dismissedNotices: [] };
    expect(applyUpdate({ ...none, ...streak(12, 1) }, streak(9, 5)).homeBestStreak?.value).toBe(12);
    expect(applyUpdate({ ...none, ...streak(9, 5) }, streak(12, 1)).homeBestStreak?.value).toBe(12);
  });

  it('[RF-INI-PAINEL-008] C07 um recorde igual ou menor não é enviado; o maior vai e fica depois da leitura do serviço', async () => {
    const f = fakeBackend({ dismissedNotices: [], ...streak(12, 0) });
    configureMemberPreferences(f.backend, { now: () => at(3) });
    await tick();
    updateMemberPreferences({ homeBestStreak: 9 });
    updateMemberPreferences({ homeBestStreak: 12 });
    await tick();
    expect(f.saved).toEqual([]);
    updateMemberPreferences({ homeBestStreak: 13 });
    await tick();
    expect(f.saved).toEqual([streak(13, 3)]);
    // The service's read still shows 12: the 13 it accepted stays.
    await refreshMemberPreferences();
    expect(getMemberPreferences().preferences.homeBestStreak?.value).toBe(13);
  });

  it('[RF-INI-PAINEL-008] C07 dois recordes esperando a conexão viram um só, o maior', async () => {
    const f = fakeBackend();
    f.setOnline(false);
    configureMemberPreferences(f.backend, { now: () => at(4) });
    await tick();
    updateMemberPreferences({ homeBestStreak: 5 });
    await tick();
    updateMemberPreferences({ homeBestStreak: 6 });
    await tick();
    f.setOnline(true);
    await retryMemberPreferences();
    expect(f.saved).toEqual([streak(6, 4)]);
  });
});
