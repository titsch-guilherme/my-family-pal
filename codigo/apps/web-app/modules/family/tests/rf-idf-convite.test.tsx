// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { button, dialog, family, member, renderFamily } from './harness.tsx';

afterEach(cleanup);

const writeText = vi.fn(async (_: string) => undefined);
beforeEach(() => {
  writeText.mockClear();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});

describe('RF-IDF-CONVITE-001/-015 add member and share on the web-app', () => {
  it('[RF-IDF-CONVITE-001] C01 creates the invite and [RF-IDF-CONVITE-015] C01 copies the link', async () => {
    const { state } = await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(await button(/Compartilhar convite/));
    const box = await screen.findByRole('dialog');
    const link = (within(box).getByLabelText('Link do convite') as HTMLInputElement).value;
    expect(link).toMatch(/\/invite\//);
    fireEvent.click(within(box).getByRole('button', { name: 'Copiar link' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(link));
    expect(await within(box).findByRole('button', { name: 'Link copiado' })).toBeTruthy();
    expect(family(state).members.find((m) => m.displayName === 'Bia')?.status).toBe('pending');
  });

  it('[RF-IDF-CONVITE-015] C02 falha ao copiar orienta a copiar manualmente', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(await button(/Compartilhar convite/));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Copiar link' }));
    expect(await screen.findByText(/copie manualmente/)).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-001] C01 enquanto cria, o botão fica ocupado e um segundo clique não cria outro convite', async () => {
    let calls = 0;
    await renderFamily('/family/add', { gateway: { createInvite: () => { calls += 1; return new Promise(() => undefined); } } });
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(await button(/Compartilhar convite/));
    const busy = (await button('Criando convite…')) as HTMLButtonElement;
    expect([busy.getAttribute('aria-busy'), busy.disabled]).toEqual(['true', false]);
    fireEvent.click(busy);
    expect(calls).toBe(1);
  });

  it('[RF-IDF-CONVITE-001] C03 nome vazio desabilita o envio', async () => {
    await renderFamily('/family/add');
    expect(((await button(/Compartilhar convite/)) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('RF-IDF-CONVITE-003 Membro pendente', () => {
  it('[RF-IDF-CONVITE-003] C01 pending shows with validity and without a stored link', async () => {
    await renderFamily('/family/members/m-pedro2');
    expect(await screen.findByText(/Vale até/)).toBeTruthy();
    expect(screen.getByText(/por segurança, não fica guardado/)).toBeTruthy();
  });
});

describe('RF-IDF-CONVITE-006 share again', () => {
  it('[RF-IDF-CONVITE-006] C01 Reenviar convite válido: o mesmo link, mesmo criado em outra sessão, e a validade não muda', async () => {
    const { state } = await renderFamily('/family/members/m-pedro2');
    const before = family(state).invites.find((i) => i.targetMemberId === 'm-pedro2' && i.status === 'open');
    fireEvent.click(await button(/Compartilhar convite/));
    const box = await screen.findByRole('dialog');
    expect((within(box).getByLabelText('Link do convite') as HTMLInputElement).value).toBe(`https://dev.my-family-pal.com/invite/${before?.token}`);
    const after = family(state).invites.filter((i) => i.targetMemberId === 'm-pedro2' && i.status === 'open');
    expect(after).toHaveLength(1);
    expect(after[0]?.expiresAt).toBe(before?.expiresAt);
  });
});

describe('RF-IDF-CONVITE-007 Cancelar convite', () => {
  it('[RF-IDF-CONVITE-007] C01 cancels and the member leaves the list', async () => {
    const { state } = await renderFamily('/family/members/m-pedro2');
    fireEvent.click(await button('Cancelar convite'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Cancelar convite' }));
    await waitFor(() => expect(member(state, 'm-pedro2')).toBeUndefined());
  });
});

describe('RF-IDF-CONVITE-008 Gerar novo convite após expirar', () => {
  it('[RF-IDF-CONVITE-008] C01 expired shows the notice and creates a new link', async () => {
    const { state } = await renderFamily('/family/members/m-ana3');
    expect(await screen.findByText('Convite expirado')).toBeTruthy();
    fireEvent.click(await button(/Gerar novo convite/));
    const box = await screen.findByRole('dialog');
    expect((within(box).getByLabelText('Link do convite') as HTMLInputElement).value).toMatch(/\/invite\//);
    expect(family(state).invites.filter((i) => i.targetMemberId === 'm-ana3' && i.status === 'open')).toHaveLength(1);
  });
});

describe('RF-IDF-CONVITE-001 dependent notice and permission', () => {
  it('[RF-IDF-CONVITE-001] C04 Aviso ao marcar "É dependente": disclaimer about dependent data with a link to the Privacy Policy', async () => {
    await renderFamily('/family/add');
    await screen.findByLabelText('Nome');
    expect(screen.queryByText('Dados de dependentes')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    const warning = screen.getByText('Dados de dependentes').closest('[role="region"]') as HTMLElement;
    expect(warning.textContent).toContain('Você é responsável pelo perfil e pelos dados deste dependente.');
    expect(within(warning).getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/#dependents');
    // Unchecking hides it again.
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    expect(screen.queryByText('Dados de dependentes')).toBeNull();
  });

  it('[RF-IDF-CONVITE-001] C06 Membro sem permissão: a tela Família não mostra "Adicionar"', async () => {
    await renderFamily('/family', { as: 'u-marina' });
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(list.textContent).toContain('Marina (você)'));
    expect(screen.queryByRole('link', { name: /Adicionar membro/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Adicionar/ })).toBeNull();
  });
});

describe('RF-IDF-CONVITE-003 share sheet closed', () => {
  it('[RF-IDF-CONVITE-003] C02 Folha de compartilhamento fechada sem enviar: Pedro continua Pendente e o convite pode ser compartilhado de novo', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    const state = createFakeState(() => NOW);
    const seeded = state.families.get('f-1')!;
    seeded.members = seeded.members.filter((m) => m.memberId !== 'm-pedro2');
    seeded.invites = seeded.invites.filter((i) => i.targetMemberId !== 'm-pedro2');

    await renderFamily('/family/add', { state });
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Pedro' } });
    fireEvent.click(await button(/Compartilhar convite/));
    const box = await screen.findByRole('dialog');
    const link = (within(box).getByLabelText('Link do convite') as HTMLInputElement).value;
    // Closed without copying or choosing where to send.
    fireEvent.click(within(box).getByRole('button', { name: 'Fechar' }));
    expect(writeText).not.toHaveBeenCalled();
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(list.textContent).toContain('Pedro'));
    const pedro = family(state).members.find((m) => m.displayName === 'Pedro')!;
    expect(pedro.status).toBe('pending');
    cleanup();

    // RF-IDF-CONVITE-006: share again gives the same link.
    await renderFamily(`/family/members/${pedro.memberId}`, { state });
    fireEvent.click(await button(/Compartilhar convite/));
    expect((within(await screen.findByRole('dialog')).getByLabelText('Link do convite') as HTMLInputElement).value).toBe(link);
  });
});

describe('RF-IDF-CONVITE-007 Link cancelado', () => {
  it('[RF-IDF-CONVITE-007] C02 Link cancelado aberto depois: mostra "convite indisponível"', async () => {
    const { state } = await renderFamily('/family/members/m-pedro2');
    fireEvent.click(await button('Cancelar convite'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Cancelar convite' }));
    await waitFor(() => expect(member(state, 'm-pedro2')).toBeUndefined());
    cleanup();
    await renderFamily('/invite/token-pedro-0000000000000', { state, signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(screen.queryByText('Pedro')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Entrar com Google e aceitar' })).toBeNull();
  });
});

describe('RF-IDF-CONVITE-014 Convite de vínculo', () => {
  it('[RF-IDF-CONVITE-014] C01 Criar convite de vínculo: o perfil mostra "Vínculo pendente" mesmo que outra mudança chegue antes do convite', async () => {
    // E2E journey 03 on Android against dev (2026-12-16): the late effect of unlinking ended the reads before the invite.
    const { createFakeFamilyGateway, createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    const state = createFakeState(() => NOW);
    const base = createFakeFamilyGateway(state);
    let old: Awaited<ReturnType<typeof base.listPendingInvites>> | null = null;
    await renderFamily('/family/members/m-lia1', {
      state,
      gateway: {
        // The projection never shows the invite here, and it does show another change.
        listPendingInvites: async (familyId, call) => old ?? (await base.listPendingInvites(familyId, call)),
        createAccountLinkInvite: async (familyId, memberId) => {
          old = await base.listPendingInvites(familyId);
          await base.renameFamily(familyId, 'Outra mudança');
          return base.createAccountLinkInvite(familyId, memberId);
        },
      },
    });
    expect(await screen.findByText('Sem conta')).toBeTruthy();
    fireEvent.click(await button(/Compartilhar convite de vínculo/));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Fechar' }));
    expect(await screen.findByText('Vínculo pendente')).toBeTruthy();
    expect(screen.queryByText('Sem conta')).toBeNull();
  });

  it('[RF-IDF-CONVITE-014] C01 Criar convite de vínculo: com o anterior vencido, "Gerar novo convite de vínculo" cria outro e abre o compartilhamento', async () => {
    const { createFakeFamilyGateway, createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    let now = new Date(NOW.getTime() - 8 * 86_400_000);
    const state = createFakeState(() => now);
    await createFakeFamilyGateway(state).createAccountLinkInvite('f-1', 'm-lia1');
    now = NOW;
    await renderFamily('/family/members/m-lia1', { state });
    fireEvent.click(await button(/Gerar novo convite de vínculo/));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /Gerar novo convite de vínculo/ })).toBeNull());
    expect(await screen.findByText('Vínculo pendente')).toBeTruthy();
  });
});
