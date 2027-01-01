// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { createFakeFamilyGateway } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, button, dialog, member, renderFamily } from './harness.tsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});
const TOKEN = 'token-pedro-0000000000000';

/** A recipe draft of the family being left and a choice of the browser itself. */
const keepOnTheDevice = () => {
  sessionStorage.setItem('mfp.recipes.draft.new', '{"name":"Bolo"}');
  localStorage.setItem('mfp.onboarding.seen', '{"v":1}');
};
const onTheDevice = () => [...Object.keys(sessionStorage), ...Object.keys(localStorage)].sort();

describe('RF-IDF-CONVITE-009/-010 acceptance screen and accepting', () => {
  it('[RF-IDF-CONVITE-009] C01 without a session shows who invited, the name and "Entrar com Google e aceitar"', async () => {
    await renderFamily(`/invite/${TOKEN}`, { signedIn: false });
    expect(await screen.findByRole('heading', { name: 'Entre na família de Guilherme' })).toBeTruthy();
    expect(screen.getByText('Pedro')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Entrar com Google e aceitar' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-010] C02 with a session and no family accepts and enters', async () => {
    const { state } = await renderFamily(`/invite/${TOKEN}`, { as: 'u-pedro' });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(member(state, 'm-pedro2')?.status).toBe('active');
  });

  it('[RF-IDF-CONVITE-010] C02 whoever was removed from a family and opens the invite straight away keeps nothing of it (DIV-2122)', async () => {
    keepOnTheDevice();
    const state = createFakeState(() => NOW);
    state.users.get('u-pedro')!.removedFromFamilyName = 'Família Alves';
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(onTheDevice()).toEqual(['mfp.onboarding.seen']);
  });

  it('[RF-IDF-CONVITE-010][RF-IDF-AUTH-005] CONVITE-010 C01 and AUTH-005 C02: returns from login with ?accept=1 and accepts without a second click', async () => {
    const { state } = await renderFamily(`/invite/${TOKEN}?accept=1`, { as: 'u-pedro' });
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(member(state, 'm-pedro2')?.status).toBe('active');
  });

  it('[RF-IDF-CONVITE-010] C02 while it is accepted the button stays in place, busy, and a second click does nothing', async () => {
    let calls = 0;
    await renderFamily(`/invite/${TOKEN}`, { as: 'u-pedro', gateway: { acceptInvite: () => { calls += 1; return new Promise(() => undefined); } } });
    fireEvent.click(await button('Aceitar convite'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Aceitar convite' }).getAttribute('aria-busy')).toBe('true'));
    fireEvent.click(await button('Aceitar convite'));
    expect(calls).toBe(1);
    expect(((await button('Aceitar convite')) as HTMLButtonElement).disabled).toBe(false);
  });

  it('[RF-IDF-AUTH-011] C01 a new person accepts the terms when accepting the invite (account created first)', async () => {
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-new';
    await renderFamily(`/invite/${TOKEN}`, { state });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(state.users.get('u-new')?.familyId).toBe('f-1');
  });

  it('[RF-IDF-AUTH-011] C01 another version of the terms in force: back from the login it waits for the click and registers the one of the service (DIV-2765)', async () => {
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-new';
    state.termsWithoutAccount = 'terms-0.2+privacy-0.1';
    await renderFamily(`/invite/${TOKEN}?accept=1`, { state });
    const accept = await button('Aceitar convite');
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toBeTruthy();
    expect(state.users.has('u-new')).toBe(false);
    fireEvent.click(accept);
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(state.users.get('u-new')?.familyId).toBe('f-1');
  });

  it('[RF-IDF-AUTH-011] C01 the terms change with the invite open: nothing is accepted, and the second click accepts the new ones (DIV-2765)', async () => {
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-new';
    await renderFamily(`/invite/${TOKEN}`, { state });
    await button('Aceitar convite');
    state.termsWithoutAccount = 'terms-0.2+privacy-0.1';
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(state.users.has('u-new')).toBe(false);
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(state.users.get('u-new')?.familyId).toBe('f-1');
  });
});

describe('RF-IDF-CONVITE-010 the context after accepting (ADR-0078)', () => {
  it('[RF-IDF-CONVITE-010] C01 the context with the new family is read before leaving the acceptance screen', async () => {
    // E2E journey 12 of 03 against dev (2026-12-20): the read that waits for the acceptance's version started as the
    // screen was left and was cancelled with it; the cache kept "no family" and Família had nothing to read.
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-new';
    const real = createFakeFamilyGateway(state);
    let accepted = false;
    const waiting: Array<() => void> = [];
    const contexts: Array<string | null> = [];
    await renderFamily(`/invite/${TOKEN}`, {
      state,
      gateway: {
        acceptInvite: async (...args) => {
          const result = await real.acceptInvite(...args);
          accepted = true;
          return result;
        },
        // As the HTTP gateway: the acceptance answered the versions it wrote, so the read below is exact (ADR-0078).
        versionedCommands: () => (accepted ? 1 : 0),
        // After the acceptance the read waits for the version the acceptance wrote (ADR-0078) until the test answers.
        getMyContext: async (call) => {
          if (accepted) await new Promise<void>((resolve) => waiting.push(resolve));
          const context = await real.getMyContext(call);
          if (accepted) contexts.push(context.family?.familyId ?? null);
          return context;
        },
      },
    });
    fireEvent.click(await button('Aceitar convite'));
    // While the context is on its way the screen stays where it is: Início, before it, had no family to read.
    await waitFor(() => expect(waiting.length).toBeGreaterThan(0));
    expect(screen.queryByText('Início')).toBeNull();
    waiting.forEach((answer) => answer());
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(contexts[0]).toBe('f-1');
  });
});

describe('RF-IDF-CONVITE-011 Convite indisponível', () => {
  it('[RF-IDF-CONVITE-011] C01 expired and unknown show the same screen', async () => {
    await renderFamily('/invite/token-ana-00000000000000000', { signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    cleanup();
    await renderFamily('/invite/nao-existe-000000000000000', { signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    cleanup();
    // Shorter than the 22 characters of the contract: the service would answer 400 (DIV-183).
    await renderFamily('/invite/nao-existe-01', { signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
  });
});

describe('RF-IDF-CONVITE-012 already a member of this family', () => {
  it('[RF-IDF-CONVITE-012] C01 shows "Você já faz parte desta família"', async () => {
    await renderFamily(`/invite/${TOKEN}`, { as: 'u-marina' });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Você já faz parte desta família')).toBeTruthy();
  });
});

describe('RF-IDF-CONVITE-013 already a member of another family', () => {
  const withOtherFamily = () => {
    const state = createFakeState(() => NOW);
    state.users.get('u-pedro')!.familyId = 'f-2';
    state.families.set('f-2', {
      familyId: 'f-2',
      name: 'Família Alves',
      members: [
        { memberId: 'm-p', displayName: 'Pedro', kind: 'adult', role: 'admin', status: 'active', userId: 'u-pedro', joinedAt: NOW.toISOString() },
        { memberId: 'm-q', displayName: 'Quinn', kind: 'adult', role: 'member', status: 'active', userId: 'u-quinn', joinedAt: NOW.toISOString() },
      ],
      invites: [],
    });
    state.users.set('u-quinn', { userId: 'u-quinn', name: 'Quinn', email: 'quinn@example.test', familyId: 'f-2' });
    return state;
  };

  it('[RF-IDF-CONVITE-013] C03 the only admin with other adults is blocked', async () => {
    await renderFamily(`/invite/${TOKEN}`, { state: withOtherFamily(), as: 'u-pedro' });
    expect(await screen.findByText('Antes de sair, escolha outro administrador')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir a lista de membros' })).toBeTruthy();
    // Who is already signed in is not told to sign in.
    expect(screen.queryByText(/Entre com sua conta Google/)).toBeNull();
  });

  it('[RF-IDF-CONVITE-013] C01/C02 leaves the current family and accepts after confirmation', async () => {
    keepOnTheDevice();
    const state = withOtherFamily();
    state.families.get('f-2')!.members[1]!.role = 'admin';
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    const leave = await button('Sair da família atual e aceitar');
    await waitFor(() => expect((leave as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(leave);
    const box = await dialog();
    expect(box.textContent).toContain('Sair da Família Alves e entrar na família de Guilherme?');
    expect(onTheDevice()).toHaveLength(2); // not before the confirmation
    fireEvent.click(within(box).getByRole('button', { name: 'Sair e aceitar' }));
    await waitFor(() => expect(state.users.get('u-pedro')?.familyId).toBe('f-1'));
    // The switch never passes by "Criar sua família": the draft of the family left goes here (ADR-0038, DIV-2122).
    await waitFor(() => expect(onTheDevice()).toEqual(['mfp.onboarding.seen']));
  });

  // cr01 IDF-006: leaving and accepting were two commands; the sole adult lost the family when the accept failed.
  it('[RF-IDF-CONVITE-013] C02 convite cancelado durante a troca: o único adulto continua na família atual', async () => {
    const state = withOtherFamily();
    const f2 = state.families.get('f-2')!;
    f2.members = f2.members.filter((m) => m.memberId !== 'm-q');
    state.users.get('u-quinn')!.familyId = undefined;
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    const leave = await button('Sair da família atual e aceitar');
    await waitFor(() => expect((leave as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(leave);
    const box = await dialog();
    state.families.get('f-1')!.invites.find((i) => i.token === TOKEN)!.status = 'revoked';
    fireEvent.click(within(box).getByRole('button', { name: 'Excluir a Família Alves e aceitar' }));
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(state.families.has('f-2')).toBe(true);
    expect(state.users.get('u-pedro')?.familyId).toBe('f-2');
  });
});

describe('RF-IDF-CONVITE-010 Convite expira entre a abertura e o aceite', () => {
  it('[RF-IDF-CONVITE-010] C03 Convite cancelado depois de aberto: on completion, shows "convite indisponível" and does not join the family', async () => {
    const state = createFakeState(() => NOW);
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    const accept = await button('Aceitar convite');
    // Cancelled by the admin while the page was open.
    state.families.get('f-1')!.invites.find((i) => i.token === TOKEN)!.status = 'revoked';
    fireEvent.click(accept);
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(state.users.get('u-pedro')?.familyId).toBeUndefined();
    expect(member(state, 'm-pedro2')?.status).toBe('pending');
  });

  it('[RF-IDF-CONVITE-010] C03 Convite expirado antes de terminar o login: a volta com ?accept=1 mostra "convite indisponível"', async () => {
    const state = createFakeState(() => NOW);
    // Valid when opened (before the login) ...
    const opened = await (await import('../src/adapters/outbound/fake-family-gateway.ts')).createFakeFamilyGateway(state).getInvitePreview(TOKEN);
    expect(opened.state).toBe('valid');
    // ... expired when the login ends; the page still has the preview it showed.
    state.families.get('f-1')!.invites.find((i) => i.token === TOKEN)!.expiresAt = new Date(NOW.getTime() - 1000).toISOString();
    await renderFamily(`/invite/${TOKEN}?accept=1`, { state, as: 'u-pedro', gateway: { getInvitePreview: async () => opened } });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(state.users.get('u-pedro')?.familyId).toBeUndefined();
  });
});
