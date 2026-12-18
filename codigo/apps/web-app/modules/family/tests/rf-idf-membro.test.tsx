// @vitest-environment jsdom
import { focusManager } from '@tanstack/react-query';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, dialog, member, renderFamily } from './harness.tsx';

afterEach(cleanup);

describe('RF-IDF-MEMBRO-001 Adicionar dependente', () => {
  it('[RF-IDF-MEMBRO-001] C01 marcar "É dependente" mostra o aviso e cria o perfil', async () => {
    const { state } = await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Theo' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    expect(screen.getByText('Dados de dependentes')).toBeTruthy();
    fireEvent.click(await button('Adicionar à família'));
    await screen.findByText('Você controla tudo');
    const theo = [...state.families.get('f-1')!.members].find((m) => m.displayName === 'Theo');
    expect(theo?.kind).toBe('dependent');
  });
});

describe('RF-LND-LEGAL-001 Política de privacidade', () => {
  it('[RF-LND-LEGAL-001] C02 o aviso de dependente leva à seção #dependents da política', async () => {
    await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Theo' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    expect(screen.getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/#dependents');
  });
});

describe('RF-IDF-MEMBRO-002 Perfil do dependente', () => {
  it('[RF-IDF-MEMBRO-002] C01 responsável vê o que gerencia e a conta opcional', async () => {
    await renderFamily('/family/members/m-lia1');
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
    expect(screen.getByText('Sem conta')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Compartilhar convite de vínculo/ })).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-002] C01 os atalhos abrem a tela do módulo, sem recarregar, filtrada para o dependente (FL-IDF-MEMBRO-02)', async () => {
    // Teste manual de 2026-12-13 (B3): eram <a href="/app/goals"> comuns, que recarregavam a página e derrubavam a sessão.
    await renderFamily('/family/members/m-lia1');
    const list = await screen.findByRole('list', { name: 'O que você gerencia' });
    const href = (name: string) => within(list).getByRole('link', { name }).getAttribute('href');
    expect(href('Metas diárias de macros')).toBe('/goals?member=m-lia1');
    expect(href('Objetivos e progresso')).toBe('/goals?member=m-lia1');
    expect(href('Treinos')).toBe('/workouts?member=m-lia1');
  });

  it('[RF-IDF-MEMBRO-002] C02 membro adulto também é responsável e vê as ações do dependente (DIV-015)', async () => {
    await renderFamily('/family/members/m-lia1', { as: 'u-marina' });
    expect(await button('Remover da família')).toBeTruthy();
  });
});

describe('RF-IDF-MEMBRO-006/-007 Conta do dependente', () => {
  const linked = async () => {
    const harness = await renderFamily('/family/members/m-lia1');
    return harness;
  };

  it('[RF-IDF-MEMBRO-006] C01 desvincula a conta Google', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const state = createFakeState(() => new Date('2026-12-09T12:00:00Z'));
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia', email: 'lia@example.test', familyId: 'f-1' });
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-lia1')!.userId = 'u-lia';
    await renderFamily('/family/members/m-lia1', { state });
    fireEvent.click(await button('Desvincular'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Desvincular' }));
    await waitFor(() => expect(member(state, 'm-lia1')?.userId).toBeUndefined());
    void linked;
  });

  it('[RF-IDF-MEMBRO-007] C02 sem conta vinculada não dá para converter em adulto', async () => {
    await renderFamily('/family/members/m-lia1');
    await screen.findByText('Você controla tudo');
    expect(screen.queryByRole('button', { name: 'Converter em perfil adulto' })).toBeNull();
    expect(screen.getByText(/vincule uma conta Google antes/)).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-007] C01 converte dependente com conta em adulto', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const state = createFakeState(() => new Date('2026-12-09T12:00:00Z'));
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia', email: 'lia@example.test', familyId: 'f-1' });
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-lia1')!.userId = 'u-lia';
    await renderFamily('/family/members/m-lia1', { state });
    fireEvent.click(await button('Converter em perfil adulto'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Converter em adulto' }));
    await waitFor(() => expect(member(state, 'm-lia1')?.kind).toBe('adult'));
  });
});

describe('RF-IDF-FAMILIA-007 Remover dependente', () => {
  it('[RF-IDF-FAMILIA-007] C01 remove e exclui o perfil do dependente', async () => {
    const { state } = await renderFamily('/family/members/m-lia1');
    fireEvent.click(await button('Remover da família'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Remover e excluir' }));
    await waitFor(() => expect(member(state, 'm-lia1')).toBeUndefined());
  });
});

describe('RF-IDF-MEMBRO-008 Perfil de membro adulto', () => {
  it('[RF-IDF-MEMBRO-008] C01 o próprio perfil mostra e-mail, papel, status e família', async () => {
    await renderFamily('/family/members/m-guilherme');
    expect(await screen.findByText('Seu perfil')).toBeTruthy();
    expect(screen.getByText('guilherme@example.test')).toBeTruthy();
    expect(screen.getAllByText('Família de Guilherme').length).toBeGreaterThan(0);
  });

  it('[RF-IDF-MEMBRO-008] C02 perfil de outro adulto não mostra o e-mail', async () => {
    await renderFamily('/family/members/m-marina1');
    await screen.findByText(/Os adultos da família veem/);
    expect(screen.queryByText('marina@example.test')).toBeNull();
  });

  it('[RF-IDF-MEMBRO-008] C03 a zona de perigo reúne Sair da família e Excluir conta no fim do próprio perfil, com o que cada uma apaga', async () => {
    await renderFamily('/family/members/m-guilherme');
    const zone = await screen.findByRole('region', { name: 'Zona de perigo' });
    expect(within(zone).getAllByRole('button').map((b) => b.textContent)).toEqual(['Sair da família', 'Excluir conta']);
    expect(within(zone).getByText('Antes de sair, torne outro adulto administrador.')).toBeTruthy();
    expect(within(zone).getByText('Apaga a sua conta, os seus dados e a família. Não dá para desfazer.')).toBeTruthy();
    // The last section of the screen, after the Preferências entry
    const preferences = screen.getByRole('link', { name: /Preferências/ });
    expect(preferences.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The confirmation stays the same
    fireEvent.click(within(zone).getByRole('button', { name: 'Excluir conta' }));
    expect(within(await dialog()).getByText('Excluir sua conta e a família?')).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-008] C03 o administrador vê Remover da família na zona de perigo do perfil de outro adulto', async () => {
    await renderFamily('/family/members/m-marina1');
    const zone = await screen.findByRole('region', { name: 'Zona de perigo' });
    expect(within(zone).getByRole('button', { name: 'Remover da família' })).toBeTruthy();
    expect(within(zone).getByText('Marina perde o acesso, e os dados pessoais de Marina deixam a família.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tornar administrador' }).closest('section')).not.toBe(zone);
  });

  it('[RF-IDF-MEMBRO-008] C04 o membro que abre o perfil de outro adulto não vê a zona de perigo', async () => {
    await renderFamily('/family/members/m-guilherme', { as: 'u-marina' });
    await screen.findByText(/Os adultos da família veem/);
    expect(screen.queryByRole('region', { name: 'Zona de perigo' })).toBeNull();
  });

  it('[RF-IDF-MEMBRO-008] C01 o próprio perfil tem a entrada Preferências, que abre a tela de preferências', async () => {
    await renderFamily('/family/members/m-guilherme');
    fireEvent.click(await screen.findByRole('link', { name: /Preferências.*Idioma, unidades e navegação/ }));
    expect(await screen.findByText('Valem para você, em todos os seus aparelhos.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Personalizar navegação/ }).getAttribute('href')).toBe('/settings/navigation');
  });
});

describe('RF-IDF-MEMBRO-009 Editar nome de exibição', () => {
  it('[RF-IDF-MEMBRO-009] C01 edita o próprio nome', async () => {
    const { state } = await renderFamily('/family/members/m-guilherme');
    fireEvent.click(await button('Editar nome'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Gui' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(member(state, 'm-guilherme')?.displayName).toBe('Gui'));
  });

  it('[RF-IDF-MEMBRO-009] C01 o nome novo aparece na hora, mesmo com a projeção atrasada', async () => {
    // Teste manual de 2026-12-13 (B4): o comando respondia 200 e a tela seguia com o nome antigo até a projeção alcançar.
    await renderFamily('/family/members/m-guilherme', { gateway: { updateMemberProfile: async () => undefined } });
    fireEvent.click(await button('Editar nome'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: '  Gui  ' } });
    fireEvent.click(await button('Salvar'));
    // In the list and in the profile, with no trace of the old name.
    await waitFor(() => expect(screen.getAllByText('Gui (você)').length).toBeGreaterThanOrEqual(2));
    expect(screen.queryByText('Guilherme (você)')).toBeNull();
    fireEvent.click(await button('Editar nome'));
    expect((await screen.findByLabelText<HTMLInputElement>('Nome')).value).toBe('Gui');
  });

  it('[RF-IDF-MEMBRO-009] C01 o nome novo não volta ao antigo quando a tela relê a projeção atrasada', async () => {
    // The family queries have no fresh time (B9): a window focus or a screen mount right after the rename refetched
    // the lagging projection and brought the old name back over the optimistic write.
    await renderFamily('/family/members/m-guilherme', { gateway: { updateMemberProfile: async () => undefined } });
    fireEvent.click(await button('Editar nome'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Gui' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(screen.getAllByText('Gui (você)').length).toBeGreaterThanOrEqual(2));
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(screen.queryByText('Guilherme (você)')).toBeNull();
    act(() => focusManager.setFocused(undefined));
  });
});

describe('RF-IDF-MEMBRO-009 Leitura atrasada depois de renomear (DEC-372 no web)', () => {
  it('[RF-IDF-MEMBRO-009] C01 a leitura que ainda traz o nome antigo é mostrada com o nome novo, e a projeção em dia fica', async () => {
    // Review of PR 141 and PR 146: backoff with confirmation instead of one fixed wait. The first new read (1 s) still
    // brings the old name; the second (2 s later) brings what the service settled on.
    let reads = 0;
    const { state } = await renderFamily('/family/members/m-guilherme', { gateway: { updateMemberProfile: async () => undefined } });
    const guilherme = member(state, 'm-guilherme')!;
    fireEvent.click(await button('Editar nome'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Gui' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(screen.getAllByText('Gui (você)').length).toBeGreaterThanOrEqual(2));
    const seen = new MutationObserver(() => {
      if (screen.queryByText('Guilherme (você)')) reads += 1;
    });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    await new Promise((resolve) => setTimeout(resolve, 1400));
    expect(reads).toBe(0);
    expect(screen.getAllByText('Gui (você)').length).toBeGreaterThanOrEqual(2);
    // The projection catches up, with the name as the service keeps it.
    (guilherme as { displayName: string }).displayName = 'Gui T.';
    await waitFor(() => expect(screen.getAllByText('Gui T. (você)').length).toBeGreaterThanOrEqual(2), { timeout: 4000 });
    seen.disconnect();
    expect(reads).toBe(0);
  }, 10_000);
});

describe('RF-IDF-MEMBRO-010 Ações conforme papel', () => {
  it('[RF-IDF-MEMBRO-010] C01 membro sem papel de administrador não vê ações sobre outros adultos', async () => {
    await renderFamily('/family/members/m-guilherme', { as: 'u-marina' });
    await screen.findByText(/Os adultos da família veem/);
    expect(screen.queryByRole('button', { name: /administrador/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
  });
});

describe('RF-IDF-MEMBRO-001 Sem permissão', () => {
  it('[RF-IDF-MEMBRO-001, RF-IDF-CONVITE-001] C03 Membro adulto adiciona dependente: só o nome, sem "É dependente" (DIV-015)', async () => {
    const { state } = await renderFamily('/family/add', { as: 'u-marina' });
    expect(await screen.findByRole('heading', { name: 'Adicionar dependente' })).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: /É dependente/ })).toBeNull();
    expect(screen.getByText('Para convidar um adulto, peça a um administrador.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Theo' } });
    fireEvent.click(await button('Adicionar à família'));
    await waitFor(() => expect([...state.families.get('f-1')!.members].find((m) => m.displayName === 'Theo')?.kind).toBe('dependent'));
  });

  it('[RF-IDF-MEMBRO-001] C04 Dependente sem permissão: /family/add volta à lista', async () => {
    const { createFakeStateFor } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    const state = createFakeStateFor('dependente', () => NOW);
    await renderFamily('/family/add', { state, as: state.currentUserId });
    expect(await screen.findByRole('list', { name: 'Membros da família' })).toBeTruthy();
    expect(screen.queryByLabelText('Nome')).toBeNull();
  });
});

describe('RF-IDF-MEMBRO-007 Sem transição automática', () => {
  it('[RF-IDF-MEMBRO-007] C03 Sem transição automática: sem data de nascimento, o dependente continua dependente com o tempo', async () => {
    // "Adicionar" asks only for the name and "É dependente": no birth date is kept.
    await renderFamily('/family/add');
    fireEvent.click(await screen.findByRole('checkbox', { name: /É dependente/ }));
    expect(screen.queryByLabelText(/nascimento/i)).toBeNull();
    expect(document.querySelector('input[type="date"]')).toBeNull();
    cleanup();

    // Years later, Lia is still a dependent: only "Converter em perfil adulto" changes that (RF-IDF-MEMBRO-007 C01).
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    let now = new Date('2026-12-09T12:00:00Z');
    const state = createFakeState(() => now);
    now = new Date('2045-01-01T12:00:00Z');
    await renderFamily('/family/members/m-lia1', { state });
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
    expect(screen.getAllByText('Dependente').length).toBeGreaterThan(0);
    expect(member(state, 'm-lia1')?.kind).toBe('dependent');
  });
});

describe('RF-IDF-MEMBRO-009 Nome de outro adulto e de pendente', () => {
  it('[RF-IDF-MEMBRO-009] C02 Administrador não edita nome de outro adulto ativo', async () => {
    await renderFamily('/family/members/m-marina1');
    expect(await button('Tornar administrador')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Editar nome' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Corrigir nome' })).toBeNull();
  });

  it('[RF-IDF-MEMBRO-009] C03 Administrador corrige nome de pendente: a tela de aceite mostra "Você aparecerá como Pedro H."', async () => {
    const { state } = await renderFamily('/family/members/m-pedro2');
    fireEvent.click(await button('Corrigir nome'));
    const field = await screen.findByLabelText('Nome');
    fireEvent.change(field, { target: { value: 'Pedro H.' } });
    expect(screen.getByText('O convite passa a mostrar “Você aparecerá como Pedro H.”.')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(member(state, 'm-pedro2')?.displayName).toBe('Pedro H.'));
    cleanup();

    // The invite link (unchanged) now shows the corrected name.
    await renderFamily('/invite/token-pedro-0000000000000', { state, signedIn: false });
    await screen.findByRole('heading', { name: 'Entre na família de Guilherme' });
    const lead = screen.getByText((_, el) => el?.tagName === 'P' && /^Você aparecerá como Pedro H\./.test(el.textContent ?? ''));
    expect(within(lead).getByText('Pedro H.')).toBeTruthy();
  });
});

describe('RF-IDF-MEMBRO-010 Recusa no servidor e no assistente', () => {
  it('[RF-IDF-MEMBRO-010] C02 Servidor recusa mesmo sem a interface: a ação é recusada e nada é alterado', async () => {
    const { createFakeFamilyGateway, createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    // Marina (Membro) calls the API directly, without any button for it.
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-marina';
    const direct = createFakeFamilyGateway(state);
    await expect(direct.removeMember('f-1', 'm-guilherme')).rejects.toMatchObject({ status: 403, problem: { code: 'admin-required' } });
    await expect(direct.changeMemberRole('f-1', 'm-marina1', 'admin')).rejects.toMatchObject({ status: 403 });
    await expect(direct.renameFamily('f-1', 'Casa')).rejects.toMatchObject({ status: 403 });
    expect(member(state, 'm-guilherme')).toBeTruthy();
    expect(member(state, 'm-marina1')?.role).toBe('member');
    expect(state.families.get('f-1')?.name).toBe('Família de Guilherme');

    // The page that still shows the action (role changed in the meantime) shows the refusal and keeps the data.
    const { HttpError } = await import('@mfp/web-networking');
    const refuse = () => Promise.reject(new HttpError({ kind: 'http', status: 403, correlationId: 'c', problem: { type: 'about:blank', title: 'admin-required', status: 403, code: 'admin-required' } }));
    const ui = await renderFamily('/family/members/m-marina1', { gateway: { removeMember: refuse } });
    fireEvent.click(await button('Remover da família'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Remover da família' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(member(ui.state, 'm-marina1')).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-010] C02 Servidor recusa: renomear a família como Membro volta admin-required e nada muda', async () => {
    const { createFakeFamilyGateway, createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { createFamilyUseCases } = await import('../src/application/family-use-cases.ts');
    const { problemCode } = await import('../src/adapters/inbound/ui/state.ts');
    const { NOW } = await import('./harness.tsx');
    // Marina (Membro) renames the family through the use cases, without the interface: the service refuses (C02).
    // C03 (the assistant) is proven only when the api-agente exists (code review cr01, AST-003).
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-marina';
    const useCases = createFamilyUseCases(createFakeFamilyGateway(state));
    const error = await useCases.renameFamily('f-1', 'Casa da Marina').then(() => null, (e: unknown) => e);
    expect(problemCode(error)).toBe('admin-required');
    expect(state.families.get('f-1')?.name).toBe('Família de Guilherme');
  });
});
