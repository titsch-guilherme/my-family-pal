import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyUpdate,
  configureMemberPreferences,
  getMemberPreferences,
  retryMemberPreferences,
  updateMemberPreferences,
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
    const { refreshMemberPreferences } = await import('../src/index.ts');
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
});
