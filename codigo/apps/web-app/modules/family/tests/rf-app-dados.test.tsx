// @vitest-environment jsdom
// RF-APP-DADOS-001 to -004 (00-compartilhado, dados-e-conexao; compartilhado/DadosEConexao prototype) on the Family
// screen of the web-app: tab data in memory, refresh (pull and button), offline, and unavailable actions.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { onlineManager } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FamilyGateway } from '../src/domain/family-gateway.ts';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, renderFamily } from './harness.tsx';

const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
};
const setWidth = (width: number) => Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });

/** Gateway whose member list can be held open, to look at the screen while a refresh runs. */
function controlledMembers() {
  const state = createFakeState(() => NOW);
  const base = createFakeFamilyGateway(state);
  let calls = 0;
  let hold: (() => void) | null = null;
  let holding = false;
  const gateway: Partial<FamilyGateway> = {
    listMembers: async (familyId, call) => {
      calls++;
      if (holding) await new Promise<void>((r) => (hold = r));
      return base.listMembers(familyId, call);
    },
  };
  return {
    state,
    gateway,
    calls: () => calls,
    holdNext: () => (holding = true),
    release: () => {
      holding = false;
      hold?.();
    },
  };
}

/** The member list once the members arrived (the empty list is on screen while they load). */
async function list() {
  const l = await screen.findByRole('list', { name: 'Membros da família' });
  await within(l).findAllByRole('listitem');
  return l;
}

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  setOnline(true);
  setWidth(390);
});
afterEach(() => {
  cleanup();
  setOnline(true);
  // TanStack's online manager only hears the browser event while a client is mounted.
  onlineManager.setOnline(true);
});

describe('RF-APP-DADOS-001 Abrir com o que está guardado e atualizar sozinho', () => {
  it('[RF-APP-DADOS-001] C01 and C03 refreshing keeps the list on screen and only shows the subtle indicator', async () => {
    setWidth(1300);
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    await list();
    c.holdNext();
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findByRole('progressbar', { name: 'Atualizando' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Membros da família' })).toBeTruthy();
    expect(screen.queryByText(/mostrando dados de/)).toBeNull();
    c.release();
    await waitFor(() => expect(screen.queryByRole('progressbar', { name: 'Atualizando' })).toBeNull());
  });

  it('[RF-APP-DADOS-001] C02 first time: loading state until the data arrives', async () => {
    const c = controlledMembers();
    c.holdNext();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    expect(await screen.findByRole('progressbar', { name: 'Carregando membros' })).toBeTruthy();
    c.release();
    expect(await list()).toBeTruthy();
  });
});

describe('RF-APP-DADOS-002 Puxar para atualizar', () => {
  it('[RF-APP-DADOS-002] C01 pulling at the top of the list and releasing fetches again', async () => {
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    const target = await list();
    const before = c.calls();
    fireEvent.touchStart(target, { touches: [{ clientY: 10 }] });
    fireEvent.touchMove(target, { touches: [{ clientY: 120 }] });
    fireEvent.touchEnd(target);
    await waitFor(() => expect(c.calls()).toBe(before + 1));
  });

  it('[RF-APP-DADOS-002] C02 dragging in the middle of the list only scrolls, without refreshing', async () => {
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    const target = await list();
    const before = c.calls();
    // The screen body is the scroll container: the member list is scrolled to the middle.
    const scroller = target.closest('main') ?? target.parentElement!.parentElement!;
    Object.defineProperty(scroller, 'scrollTop', { configurable: true, value: 200 });
    fireEvent.touchStart(target, { touches: [{ clientY: 10 }] });
    fireEvent.touchMove(target, { touches: [{ clientY: 120 }] });
    fireEvent.touchEnd(target);
    await new Promise((r) => setTimeout(r, 50));
    expect(c.calls()).toBe(before);
  });

  it('[RF-APP-DADOS-002] C03 and C04 "Atualizar" button on the wide window and "Atualizado" announcement', async () => {
    setWidth(1300);
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    await list();
    const before = c.calls();
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    await waitFor(() => expect(c.calls()).toBe(before + 1));
    expect(await screen.findByText('Atualizado')).toBeTruthy();
  });

  // E2E da jornada 03 contra dev (2026-12-14): a lista dizia "conta vinculada" e o perfil aberto ao lado seguia "Sem conta".
  it('[RF-APP-DADOS-002] C03 "Atualizar" on the wide window also reads again the profile open beside the list', async () => {
    setWidth(1300);
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let profileReads = 0;
    await renderFamily('/family/members/m-lia1', {
      state,
      gateway: { getMemberProfile: (...args) => ((profileReads += 1), real.getMemberProfile(...args)) },
    });
    await screen.findByText('Você controla tudo');
    const before = profileReads;
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    await waitFor(() => expect(profileReads).toBe(before + 1));
  });

  // cr01 CMP-004: on the phone the gesture is the visible way; screen readers and the keyboard keep the action.
  it('[RF-APP-DADOS-002] C03 the phone keeps "Atualizar" for screen readers and the keyboard, hidden on screen', async () => {
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    await list();
    const button = screen.getByRole('button', { name: 'Atualizar' });
    expect(button.classList.contains('mfp-assistive-only')).toBe(true);
    const before = c.calls();
    fireEvent.click(button);
    await waitFor(() => expect(c.calls()).toBe(before + 1));
    expect(await screen.findByText('Atualizado')).toBeTruthy();
  });

  // cr01 CMP-003 (APP-P-10): a refresh that fails is not announced as "Atualizado"; the list stays with the banner.
  it('[RF-APP-DADOS-002] C03 a refresh that fails keeps the list, says so and is not announced as done', async () => {
    setWidth(1300);
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let failing = false;
    await renderFamily('/family', {
      state,
      gateway: {
        listMembers: async (...args) => {
          if (failing) throw new Error('503');
          return real.listMembers(...args);
        },
      },
    });
    await list();
    failing = true;
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    const notices = await screen.findAllByText(/^Não foi possível atualizar, mostrando dados de \d{2}:\d{2}$/);
    expect(notices.length).toBeGreaterThan(0);
    expect(screen.queryByText('Atualizado')).toBeNull();
    expect(screen.getByRole('list', { name: 'Membros da família' })).toBeTruthy();
    failing = false;
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findByText('Atualizado')).toBeTruthy();
    expect(screen.queryByText(/Não foi possível atualizar/)).toBeNull();
  });

  it('[RF-APP-DADOS-002] C05 puxar sem conexão mostra a hora dos dados e mantém a lista', async () => {
    setWidth(1300);
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    await list();
    setOnline(false);
    const before = c.calls();
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findByText(/^Sem conexão\. Os dados são de \d{2}:\d{2}$/)).toBeTruthy();
    expect(c.calls()).toBe(before);
    expect(screen.getByRole('list', { name: 'Membros da família' })).toBeTruthy();
  });
});

describe('RF-APP-DADOS-003 Sem conexão: a tela continua legível', () => {
  it('[RF-APP-DADOS-003] C01 sem conexão mostra o guardado com o aviso e a hora', async () => {
    await renderFamily('/family');
    await list();
    setOnline(false);
    expect(await screen.findByText(/^Sem conexão, mostrando dados de \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Membros da família' })).toBeTruthy();
  });

  it('[RF-APP-DADOS-003] C02 a conexão volta: atualiza sozinha e o aviso some', async () => {
    const c = controlledMembers();
    await renderFamily('/family', { state: c.state, gateway: c.gateway });
    await list();
    setOnline(false);
    await screen.findByText(/mostrando dados de/);
    const before = c.calls();
    setOnline(true);
    await waitFor(() => expect(screen.queryByText(/mostrando dados de/)).toBeNull());
    await waitFor(() => expect(c.calls()).toBeGreaterThan(before));
  });

  // cr01 CMP-005: the web keeps nothing between reloads, so opening offline used to load forever.
  it('[RF-APP-DADOS-003] opening offline says so instead of loading forever, and loads when the connection is back', async () => {
    setOnline(false);
    onlineManager.setOnline(false);
    await renderFamily('/family');
    expect(await screen.findByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
    expect(screen.queryByRole('progressbar', { name: 'Carregando membros' })).toBeNull();
    setOnline(true);
    onlineManager.setOnline(true);
    expect(await list()).toBeTruthy();
  });

  it('[RF-APP-DADOS-003] C03 online there is no stale data notice', async () => {
    await renderFamily('/family');
    await list();
    expect(screen.queryByText(/Sem conexão/)).toBeNull();
  });
});

describe('RF-APP-DADOS-004 Sem conexão: ações da família ficam indisponíveis', () => {
  it('[RF-APP-DADOS-004] C01 and C02 "Adicionar membro" unavailable, with the notice, and nothing is queued', async () => {
    await renderFamily('/family');
    await list();
    setOnline(false);
    const add = await screen.findByRole('button', { name: 'Adicionar membro' });
    expect(add.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(add);
    expect(await screen.findByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Adicionar membro' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Renomear a família' }).getAttribute('aria-disabled')).toBe('true');
  });

  it('[RF-APP-DADOS-004] C03 a ação volta com a conexão, sem sair da tela', async () => {
    await renderFamily('/family');
    await list();
    setOnline(false);
    await screen.findByRole('button', { name: 'Adicionar membro' });
    setOnline(true);
    expect(await screen.findByRole('link', { name: 'Adicionar membro' })).toBeTruthy();
  });
});

describe('RF-APP-DADOS member profiles', () => {
  it('[RF-APP-DADOS-003] C01 the profile stays readable offline, with the notice and the time', async () => {
    await renderFamily('/family/members/m-lia1');
    await screen.findByRole('button', { name: 'Editar nome' });
    setOnline(false);
    // The family list behind (hidden in compact) has its own banner; the profile draws one at its top.
    const banners = await screen.findAllByText(/^Sem conexão, mostrando dados de \d{2}:\d{2}$/);
    expect(banners.some((b) => b.closest('.mfp-list-detail__detail'))).toBe(true);
    expect(screen.getByRole('button', { name: 'Editar nome' })).toBeTruthy();
  });

  it('[RF-APP-DADOS-004] C02 an action on the profile while offline warns and sends nothing', async () => {
    const { state } = await renderFamily('/family/members/m-lia1');
    await screen.findByRole('button', { name: 'Editar nome' });
    const before = JSON.stringify(state.families.get('f-1'));
    setOnline(false);
    fireEvent.click(screen.getByRole('button', { name: 'Editar nome' }));
    fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'Lia Souza' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
    expect(JSON.stringify(state.families.get('f-1'))).toBe(before);
  });
});
