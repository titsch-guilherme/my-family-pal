// @vitest-environment jsdom
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpError } from '@mfp/web-networking';
import { afterEach, describe, expect, it, vi } from 'vitest';
import familyModule from '../src/module.tsx';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import type { MyContext } from '../src/domain/family.ts';
import { NOW, button, dialog, family, member, renderFamily } from './harness.tsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

/** A recipe draft, a workout not sent yet and a choice of the browser itself. */
const keepOnTheDevice = () => {
  sessionStorage.setItem('mfp.recipes.draft.new', '{"name":"Bolo"}');
  localStorage.setItem('mfp.workouts.session.s1', '{"revision":3}');
  localStorage.setItem('mfp.onboarding.seen', '{"v":1}');
};
const onTheDevice = () => [...Object.keys(sessionStorage), ...Object.keys(localStorage)].sort();

describe('remote family', () => {
  it('cumpre o contrato FeatureModule (inclui a montagem /invite)', () => {
    expect(assertFeatureModule(familyModule, { id: 'family' })).toBe(familyModule);
  });
});

describe('RF-IDF-FAMILIA-001 Criar a primeira família', () => {
  it('[RF-IDF-FAMILIA-001] C01/C02 cria com o nome sugerido "Família de {primeiro nome}"', async () => {
    const { state } = await renderFamily('/family/create', { as: 'u-casey' });
    // The field shows up before the account's first name is read: the suggested name is what to wait for.
    await waitFor(() => expect((screen.getByLabelText('Nome da família') as HTMLInputElement).value).toBe('Família de Casey'));
    fireEvent.click(await button('Criar família'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect([...state.families.values()].some((f) => f.name === 'Família de Casey')).toBe(true);
  });

  // E2E journey 01 against dev (2026-12-14): the account was created, the read model took 9.5 s to have it, and
  // "Criar sua família" sent the person back to the terms without a word.
  const noAccount = () => new HttpError({ kind: 'http', status: 404, correlationId: 'test', problem: { type: 'about:blank', title: 'x', status: 404, code: 'account-not-registered' } });

  it('[RF-IDF-AUTH-011] C01 conta recém-criada que a leitura ainda não tem: "Criar sua família" espera em vez de voltar aos termos', async () => {
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let behind = 1;
    await renderFamily({ pathname: '/family/create', state: { accountCreated: true } }, {
      as: 'u-casey',
      state,
      gateway: { getMyContext: async () => (behind-- > 0 ? Promise.reject(noAccount()) : real.getMyContext()) },
    });
    expect(await screen.findByRole('progressbar')).toBeTruthy();
    const field = (await screen.findByLabelText('Nome da família', undefined, { timeout: 3000 })) as HTMLInputElement;
    expect(field.value).toBe('Família de Casey');
    expect(screen.queryByText('Conta')).toBeNull();
  });

  it('[RF-IDF-AUTH-011] C01 se a conta não aparece depois das esperas, mostra a falha com "Tentar de novo" e não volta aos termos', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let reads = 0;
      await renderFamily({ pathname: '/family/create', state: { accountCreated: true } }, {
        as: 'u-casey',
        gateway: { getMyContext: async () => Promise.reject((reads += 1, noAccount())) },
      });
      await vi.advanceTimersByTimeAsync(16_000);
      expect(await screen.findByText('Não foi possível criar a família. Verifique a conexão e tente de novo.')).toBeTruthy();
      expect(await button('Tentar de novo')).toBeTruthy();
      expect(screen.queryByText('Conta')).toBeNull();
      expect(reads).toBe(5);
    } finally {
      vi.useRealTimers();
    }
  });

  it('[RF-IDF-FAMILIA-001] sem conta e sem ter acabado de aceitar os termos, vai para os termos', async () => {
    await renderFamily('/family/create', { as: 'u-casey', gateway: { getMyContext: async () => Promise.reject(noAccount()) } });
    expect(await screen.findByText('Conta')).toBeTruthy();
  });

  // E2E journey 01 against dev (DIV-1182): signing out and in again opened the form without the person's name, with the
  // field empty and the button off.
  it.each([
    ['o serviço falha', () => new HttpError({ kind: 'http', status: 500, correlationId: 'test' })],
    ['a conexão cai', () => new HttpError({ kind: 'network', correlationId: 'test' })],
  ])('[RF-IDF-FAMILIA-001] se a leitura da conta falha (%s), mostra o aviso com "Tentar de novo" em vez do formulário vazio', async (_, failure) => {
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let down = true;
    await renderFamily('/family/create', {
      as: 'u-casey',
      state,
      gateway: { getMyContext: async () => (down ? Promise.reject(failure()) : real.getMyContext()) },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível concluir. Verifique a conexão e tente de novo.');
    expect(screen.queryByLabelText('Nome da família')).toBeNull();
    down = false;
    fireEvent.click(await button('Tentar de novo'));
    await waitFor(() => expect((screen.getByLabelText('Nome da família') as HTMLInputElement).value).toBe('Família de Casey'));
    expect(((await button('Criar família')) as HTMLButtonElement).disabled).toBe(false);
  });

  it('[RF-IDF-FAMILIA-001] leitura da conta recusada por excesso de pedidos (429): tenta de novo sozinha e abre o formulário preenchido', async () => {
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let refused = 1;
    await renderFamily('/family/create', {
      as: 'u-casey',
      state,
      gateway: { getMyContext: async () => (refused-- > 0 ? Promise.reject(new HttpError({ kind: 'http', status: 429, correlationId: 'test' })) : real.getMyContext()) },
    });
    const field = (await screen.findByLabelText('Nome da família', undefined, { timeout: 3000 })) as HTMLInputElement;
    await waitFor(() => expect(field.value).toBe('Família de Casey'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-IDF-FAMILIA-001] se uma nova leitura falha com o formulário aberto, o que foi digitado continua na tela', async () => {
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    let down = false;
    const { queryClient } = await renderFamily('/family/create', {
      as: 'u-casey',
      state,
      gateway: { getMyContext: async () => (down ? Promise.reject(new HttpError({ kind: 'network', correlationId: 'test' })) : real.getMyContext()) },
    });
    await waitFor(() => expect((screen.getByLabelText('Nome da família') as HTMLInputElement).value).toBe('Família de Casey'));
    fireEvent.change(screen.getByLabelText('Nome da família'), { target: { value: 'Casa da Casey' } });
    down = true;
    await queryClient.refetchQueries({ queryKey: ['family', 'context'] });
    await waitFor(() => expect(queryClient.getQueryState(['family', 'context'])?.status).toBe('error'));
    expect((screen.getByLabelText('Nome da família') as HTMLInputElement).value).toBe('Casa da Casey');
  });

  it('[RF-IDF-FAMILIA-001] nome vazio desabilita "Criar família"', async () => {
    await renderFamily('/family/create', { as: 'u-casey' });
    fireEvent.change(await screen.findByLabelText('Nome da família'), { target: { value: '   ' } });
    expect(((await button('Criar família')) as HTMLButtonElement).disabled).toBe(true);
  });

  it('[RF-IDF-FAMILIA-001] C01 enquanto cria, o botão fica ocupado e um segundo clique não cria outra família', async () => {
    let calls = 0;
    await renderFamily('/family/create', { as: 'u-casey', gateway: { createFamily: () => { calls += 1; return new Promise(() => undefined); } } });
    fireEvent.click(await button('Criar família'));
    const busy = (await button('Criando…')) as HTMLButtonElement;
    expect([busy.getAttribute('aria-busy'), busy.disabled]).toEqual(['true', false]);
    fireEvent.click(busy);
    expect(calls).toBe(1);
  });

  it('[RF-IDF-FAMILIA-001] C02 a família criada vale na hora, mesmo com o contexto do servidor atrasado', async () => {
    // GetMyContext is a projection: right after CMD-CreateFamily it may still say "no family" (or the family just left).
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-casey';
    const real = createFakeFamilyGateway(state);
    let lagging = 0;
    const { queryClient } = await renderFamily('/family/create', {
      state,
      gateway: {
        createFamily: async (name) => {
          const created = await real.createFamily(name);
          lagging = 2;
          return created;
        },
        getMyContext: async (options) => {
          const context = await real.getMyContext(options);
          return lagging-- > 0 ? { ...context, family: null } : context;
        },
      },
    });
    fireEvent.click(await button('Criar família'));
    expect(await screen.findByText('Início')).toBeTruthy();
    const created = [...state.families.values()].find((f) => f.name === 'Família de Casey')!;
    const family = () => queryClient.getQueryData<MyContext>(['family', 'context'])?.family;
    expect(family()).toMatchObject({ familyId: created.familyId, memberId: created.members[0]!.memberId, role: 'admin' });
    // A lagging answer never replaces it; once the projection agrees, its answer is the one kept.
    await queryClient.refetchQueries({ queryKey: ['family', 'context'] });
    expect(lagging).toBe(0);
    expect(family()?.familyId).toBe(created.familyId);
    await queryClient.refetchQueries({ queryKey: ['family', 'context'] });
    expect(lagging).toBeLessThan(0);
    expect(family()).toMatchObject({ familyId: created.familyId, name: 'Família de Casey' });
  });

  it('[RF-IDF-FAMILIA-001] C02 a lista aberta logo depois de criar, com a leitura ainda recusada, tenta de novo sozinha', async () => {
    // E2E journey 03 against dev (2026-12-14): ListMembers answered 403 right after CMD-CreateFamily and the screen
    // stayed on "Você não tem acesso a esta família".
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-casey';
    const real = createFakeFamilyGateway(state);
    let refused = 0;
    let reads = 0;
    await renderFamily('/family/create', {
      state,
      gateway: {
        createFamily: async (name) => {
          const created = await real.createFamily(name);
          refused = 1;
          return created;
        },
        listMembers: async (familyId, call) => {
          reads += 1;
          if (refused-- > 0) throw new HttpError({ kind: 'http', status: 403, correlationId: 'fake', problem: { type: 'about:blank', title: 'not-a-family-member', status: 403, code: 'not-a-family-member' } });
          return real.listMembers(familyId, call);
        },
      },
    });
    fireEvent.click(await button('Criar família'));
    // Longer on "Início" than the first wait: the reads after the command have stopped (no family screen open).
    await screen.findByRole('link', { name: 'Abrir a família' });
    await new Promise((r) => setTimeout(r, 1300));
    fireEvent.click(screen.getByRole('link', { name: 'Abrir a família' }));
    expect(await screen.findByText('Casey (você)', {}, { timeout: 4000 })).toBeTruthy();
    expect(reads).toBe(2);
    expect(screen.queryByText('Você não tem acesso a esta família')).toBeNull();
  });

  it('[RF-IDF-FAMILIA-001] quem já tem família vai para a tela Família', async () => {
    await renderFamily('/family/create');
    expect(await screen.findByRole('list', { name: 'Membros da família' })).toBeTruthy();
  });
});

describe('RF-IDF-FAMILIA-002 Tela Família', () => {
  it('[RF-IDF-FAMILIA-002] C01 lista você primeiro, com papel, pendentes e dependentes', async () => {
    await renderFamily('/family');
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    const rows = await within(list).findAllByRole('listitem');
    expect(rows[0]?.textContent).toContain('Guilherme (você)');
    expect(rows[0]?.textContent).toContain('Conta Google · Administrador');
    expect(list.textContent).toContain('Convite expirado · gere um novo');
    expect(list.textContent).toContain('Menor de idade · gerenciado por você');
  });

  it('[RF-IDF-FAMILIA-002] C02 o membro vê "Adicionar dependente", a ajuda e "gerenciado por você"; não renomeia (DIV-015)', async () => {
    await renderFamily('/family', { as: 'u-marina' });
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    await within(list).findAllByRole('listitem');
    expect(screen.queryByRole('link', { name: /Adicionar membro/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Adicionar dependente/ })).toBeTruthy();
    expect(screen.getByText('Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google.')).toBeTruthy();
    expect(list.textContent).toContain('Menor de idade · gerenciado por você');
    expect(screen.queryByRole('button', { name: 'Renomear a família' })).toBeNull();
  });

  it('[RF-IDF-FAMILIA-002] sem acesso (403) mostra o erro sem nova tentativa', async () => {
    const { HttpError } = await import('@mfp/web-networking');
    await renderFamily('/family', {
      gateway: { listMembers: () => Promise.reject(new HttpError({ kind: 'http', status: 403, correlationId: 'c' })) },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('não tem acesso');
  });

  // E2E da jornada 03 contra dev (2026-12-14): com o serviço ocupado (503) o perfil dizia "Membro não encontrado. Ele
  // pode ter saído da família". Só o 404 diz que o membro saiu.
  it('[RF-IDF-FAMILIA-002] C03 perfil que falha ao carregar (503) oferece nova tentativa em vez de "Membro não encontrado"', async () => {
    const { HttpError } = await import('@mfp/web-networking');
    let busy = true;
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    await renderFamily('/family/members/m-lia1', {
      state,
      gateway: {
        getMemberProfile: (...args) =>
          busy ? Promise.reject(new HttpError({ kind: 'http', status: 503, correlationId: 'c' })) : real.getMemberProfile(...args),
      },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar os membros');
    expect(screen.queryByText('Membro não encontrado')).toBeNull();
    busy = false;
    fireEvent.click(await button('Tentar de novo'));
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
  });

  it('[RF-IDF-FAMILIA-002] C03 perfil que falha uma vez por serviço ocupado (503) é lido de novo sem a pessoa pedir', async () => {
    // Found by the E2E journeys against dev under load: the profile was the one read of the app that never tried
    // again, so a single busy answer left "Não foi possível carregar os membros" on screen.
    const { HttpError } = await import('@mfp/web-networking');
    let failures = 1;
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    await renderFamily('/family/members/m-lia1', {
      state,
      appRetries: true,
      gateway: {
        getMemberProfile: (...args) =>
          failures-- > 0 ? Promise.reject(new HttpError({ kind: 'http', status: 503, correlationId: 'c' })) : real.getMemberProfile(...args),
      },
    });
    expect(await screen.findByText('Você controla tudo', undefined, { timeout: 4000 })).toBeTruthy();
    expect(screen.queryByText('Não foi possível carregar os membros')).toBeNull();
  });

  // DIV-2491: the profile reads the family, the members and the invites too.
  it.each(['getFamily', 'listMembers', 'listPendingInvites'] as const)('[RF-IDF-FAMILIA-002] C03 perfil aberto com %s falhando (500) oferece nova tentativa em vez de carregar para sempre', async (read) => {
    let busy = true;
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    const failing = (...args: never[]) =>
      busy ? Promise.reject(new HttpError({ kind: 'http', status: 500, correlationId: 'c' })) : (real[read] as (...a: never[]) => Promise<never>)(...args);
    await renderFamily('/family/members/m-lia1', { state, gateway: { [read]: failing } });
    await waitFor(() => expect(screen.getAllByText('Não foi possível carregar os membros').length).toBeGreaterThan(0));
    await waitFor(() => expect(screen.queryByText('Carregando')).toBeNull());
    expect(screen.queryByText('Membro não encontrado')).toBeNull();
    busy = false;
    for (const retry of await screen.findAllByRole('button', { name: 'Tentar de novo' })) fireEvent.click(retry);
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
  });

  it.each(['getMyContext', 'getFamily', 'listMembers', 'listPendingInvites', 'getMemberProfile'] as const)('[RF-IDF-FAMILIA-002] C03 a releitura de %s que falha (500) mantém o perfil na tela', async (read) => {
    let busy = false;
    let refused = 0;
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    const failing = (...args: never[]) => {
      if (!busy) return (real[read] as (...a: never[]) => Promise<never>)(...args);
      refused += 1;
      return Promise.reject(new HttpError({ kind: 'http', status: 500, correlationId: 'c' }));
    };
    await renderFamily('/family/members/m-lia1', { state, gateway: { [read]: failing } });
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
    busy = true;
    // Coming back to the tab reads everything again.
    window.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(refused).toBeGreaterThan(0));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.getByText('Você controla tudo')).toBeTruthy();
    expect(screen.queryByText('Membro não encontrado')).toBeNull();
  });

  it.each(['/family', '/family/members/m-lia1'])('[RF-IDF-FAMILIA-002] C03 quem saiu da família não continua vendo os dados dela quando o contexto falha (500) e as outras leituras são recusadas (403): %s', async (path) => {
    let removed = false;
    const state = createFakeState(() => NOW);
    const real = createFakeFamilyGateway(state);
    const answering = (read: 'getMyContext' | 'getFamily' | 'listMembers' | 'getMemberProfile', status: number) =>
      (...args: never[]) => (removed ? Promise.reject(new HttpError({ kind: 'http', status, correlationId: 'c' })) : (real[read] as (...a: never[]) => Promise<never>)(...args));
    await renderFamily(path, {
      state,
      gateway: { getMyContext: answering('getMyContext', 500), getFamily: answering('getFamily', 403), listMembers: answering('listMembers', 403), getMemberProfile: answering('getMemberProfile', 500) },
    });
    expect((await screen.findAllByText(/^Lia/)).length).toBeGreaterThan(0);
    removed = true;
    window.dispatchEvent(new Event('visibilitychange'));
    expect(await screen.findByText('Não foi possível carregar os membros')).toBeTruthy();
    expect(screen.queryAllByText(/^Lia/)).toHaveLength(0);
    expect(screen.queryByText('Você controla tudo')).toBeNull();
  });

  it('[RF-IDF-FAMILIA-002] C03 perfil de quem não está mais na família (404) diz "Membro não encontrado"', async () => {
    await renderFamily('/family/members/m-nao-existe');
    expect((await screen.findByRole('alert')).textContent).toContain('Membro não encontrado');
  });
  // Revisão do PR 136: o 403 (quem acabou de ser removido da família) oferecia "Tentar de novo", que nunca daria certo.
  it('[RF-IDF-FAMILIA-002] C03 perfil que o servidor recusa (403) termina como o 404, sem "Tentar de novo"', async () => {
    const { HttpError } = await import('@mfp/web-networking');
    await renderFamily('/family/members/m-lia1', {
      gateway: { getMemberProfile: () => Promise.reject(new HttpError({ kind: 'http', status: 403, correlationId: 'c' })) },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('Membro não encontrado');
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  });
});

describe('RF-IDF-FAMILIA-003 Nome da família', () => {
  it('[RF-IDF-FAMILIA-003] C01 administrador renomeia', async () => {
    const { state } = await renderFamily('/family');
    fireEvent.click(await button('Renomear a família'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: '  Casa   Silva ' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(family(state).name).toBe('Casa Silva'));
  });
  it('[RF-IDF-FAMILIA-003] C01 Enter no campo salva, como o botão (Field: envio pelo teclado)', async () => {
    const { state } = await renderFamily('/family');
    fireEvent.click(await button('Renomear a família'));
    const field = await screen.findByLabelText('Nome');
    expect(field.getAttribute('enterkeyhint')).toBe('done');
    fireEvent.change(field, { target: { value: 'Casa Souza' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() => expect(family(state).name).toBe('Casa Souza'));
  });

  it('[RF-IDF-FAMILIA-003] C02 Enter com nome inválido não envia nada', async () => {
    const { state } = await renderFamily('/family');
    const before = family(state).name;
    fireEvent.click(await button('Renomear a família'));
    const field = await screen.findByLabelText('Nome');
    fireEvent.change(field, { target: { value: '   ' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(family(state).name).toBe(before);
  });
});

describe('RF-IDF-FAMILIA-004/-005/-006 Papéis e remoção', () => {
  it('[RF-IDF-FAMILIA-004] C01 promove membro a administrador com confirmação', async () => {
    const { state } = await renderFamily('/family/members/m-marina1');
    fireEvent.click(await button('Tornar administrador'));
    const box = await dialog();
    expect(box.textContent).toContain('Tornar Marina administrador?');
    fireEvent.click(within(box).getByRole('button', { name: 'Tornar administrador' }));
    await waitFor(() => expect(member(state, 'm-marina1')?.role).toBe('admin'));
  });

  it('[RF-IDF-FAMILIA-004] C01 quem foi promovido por outro adulto ganha as ações de administrador ao abrir uma tela', async () => {
    // Manual test of 2026-12-13 (B9): the list said Admin, but the admin actions only came after a new sign-in.
    const { state } = await renderFamily('/family', { as: 'u-marina' });
    await screen.findByText('Marina (você)');
    expect(screen.queryByRole('link', { name: /Adicionar membro/ })).toBeNull();
    member(state, 'm-marina1')!.role = 'admin'; // Guilherme promotes Marina in his own session
    fireEvent.click(screen.getByRole('link', { name: /Marina \(você\)/ }));
    expect(await button('Remover meu papel de administrador')).toBeTruthy();
    // The list beside the profile now offers what an admin can do.
    expect(await screen.findByRole('link', { name: /Adicionar membro/ })).toBeTruthy();
  });

  it('[RF-IDF-FAMILIA-005] C01 quem foi rebaixado por outro adulto vê o papel novo na lista e no perfil', async () => {
    // Manual test of 2026-12-13 (B9): demoted, the list kept saying Admin while the profile said Member.
    const state = (await renderFamily('/family', { as: 'u-marina' })).state;
    cleanup();
    member(state, 'm-marina1')!.role = 'admin';
    await renderFamily('/family', { as: 'u-marina', state });
    await screen.findByText('Marina (você)');
    member(state, 'm-marina1')!.role = 'member'; // Guilherme demotes Marina in his own session
    fireEvent.click(screen.getByRole('link', { name: /Marina \(você\)/ }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Remover meu papel de administrador' })).toBeNull());
    const row = screen.getByRole('link', { name: /Marina \(você\)/ });
    await waitFor(() => expect(row.textContent).not.toContain('Administrador'));
  });

  it('[RF-IDF-FAMILIA-005] C02 único administrador não vê a opção de deixar o papel', async () => {
    await renderFamily('/family/members/m-guilherme');
    await screen.findByText(/Você é o único administrador/);
    expect(screen.queryByRole('button', { name: 'Remover meu papel de administrador' })).toBeNull();
  });

  it('[RF-IDF-FAMILIA-006] C01 remove membro adulto após confirmação reforçada', async () => {
    const { state } = await renderFamily('/family/members/m-marina1');
    fireEvent.click(await button('Remover da família'));
    const box = await dialog();
    expect(within(box).getAllByRole('listitem')).toHaveLength(3);
    fireEvent.click(within(box).getByRole('button', { name: 'Remover da família' }));
    await waitFor(() => expect(member(state, 'm-marina1')).toBeUndefined());
  });

  /** Guilherme removes Marina on his own device; `state` then belongs to Marina's. */
  const marinaRemoved = async (state: ReturnType<typeof createFakeState>) => {
    const viewer = state.currentUserId;
    state.currentUserId = 'u-guilherme';
    await createFakeFamilyGateway(state).removeMember('f-1', 'm-marina1');
    state.currentUserId = viewer;
  };
  const NOTICE = 'Você não faz mais parte da família Família de Guilherme.';

  it('[RF-IDF-FAMILIA-006] C01 na abertura do app, quem foi removido vê o aviso e "Criar sua família"', async () => {
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-marina';
    await marinaRemoved(state);
    await renderFamily('/family', { state });
    expect(await screen.findByText(NOTICE)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Criar sua família' })).toBeTruthy();
  });

  it('[RF-IDF-FAMILIA-006] C01 o que o navegador guardava da família sai dele (DIV-2122)', async () => {
    keepOnTheDevice();
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-marina';
    await marinaRemoved(state);
    await renderFamily('/family', { state });
    await screen.findByText(NOTICE);
    // The page erases right after it shows the notice.
    await waitFor(() => expect(onTheDevice()).toEqual(['mfp.onboarding.seen']));
  });

  it('[RF-IDF-FAMILIA-006] C01 na próxima ação, com o app já aberto na lista, quem foi removido vê o aviso', async () => {
    const { state } = await renderFamily('/family', { as: 'u-marina' });
    await screen.findByText('Marina (você)');
    await marinaRemoved(state);
    fireEvent.click((await screen.findAllByRole('button', { name: 'Atualizar' }))[0]!);
    expect(await screen.findByText(NOTICE)).toBeTruthy();
    expect(screen.queryByText('Você não tem acesso a esta família')).toBeNull();
  });

  it('[RF-IDF-FAMILIA-006] C01 na próxima ação, com o próprio perfil aberto, quem foi removido vê o aviso', async () => {
    const { state } = await renderFamily('/family/members/m-marina1', { as: 'u-marina' });
    const leaveButton = await button('Sair da família');
    await marinaRemoved(state);
    fireEvent.click(leaveButton);
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Sair da família' }));
    expect(await screen.findByText(NOTICE)).toBeTruthy();
  });

  it('[RF-IDF-FAMILIA-006] C01 quem nunca foi removido não vê o aviso', async () => {
    await renderFamily('/family/create', { as: 'u-casey' });
    expect(await screen.findByRole('heading', { name: 'Criar sua família' })).toBeTruthy();
    expect(screen.queryByText(/Você não faz mais parte/)).toBeNull();
  });
});

describe('RF-IDF-FAMILIA-008 Sair da família', () => {
  it('[RF-IDF-FAMILIA-008] C01 membro sai e vê "Criar sua família" com o aviso', async () => {
    const { state } = await renderFamily('/family/members/m-marina1', { as: 'u-marina' });
    fireEvent.click(await button('Sair da família'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Sair da família' }));
    expect(await screen.findByText('Você não faz mais parte da família Família de Guilherme.')).toBeTruthy();
    expect(member(state, 'm-marina1')).toBeUndefined();
  });

  it('[RF-IDF-FAMILIA-008] C01 o que o navegador guardava da família sai dele (ADR-0038, DIV-2122)', async () => {
    keepOnTheDevice();
    await renderFamily('/family/members/m-marina1', { as: 'u-marina' });
    fireEvent.click(await button('Sair da família'));
    expect(onTheDevice()).toHaveLength(3); // not before the confirmation
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Sair da família' }));
    await screen.findByText('Você não faz mais parte da família Família de Guilherme.');
    // The page erases right after it shows the notice.
    await waitFor(() => expect(onTheDevice()).toEqual(['mfp.onboarding.seen']));
  });

  it('[RF-IDF-FAMILIA-008] C03 único administrador é orientado a escolher outro antes', async () => {
    await renderFamily('/family/members/m-guilherme');
    fireEvent.click(await button('Sair da família'));
    expect((await dialog()).textContent).toContain('Antes de sair, escolha outro administrador');
  });
});

describe('RF-IDF-FAMILIA-005/-006/-008 Dois administradores, próprio perfil, pendente e dependente', () => {
  const twoAdmins = async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    const state = createFakeState(() => NOW);
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-marina1')!.role = 'admin';
    return state;
  };

  it('[RF-IDF-FAMILIA-005] C01 Rebaixar outro administrador: Marina passa a ter papel Membro', async () => {
    const state = await twoAdmins();
    await renderFamily('/family/members/m-marina1', { state });
    fireEvent.click(await button('Remover papel de administrador'));
    const box = await dialog();
    expect(box.textContent).toContain('Remover o papel de administrador de Marina?');
    fireEvent.click(within(box).getByRole('button', { name: 'Remover papel' }));
    await waitFor(() => expect(member(state, 'm-marina1')?.role).toBe('member'));
    expect(member(state, 'm-marina1')?.status).toBe('active');
  });

  it('[RF-IDF-FAMILIA-006] C02 Não remove a si mesmo: no próprio perfil a ação é "Sair da família", não "Remover"', async () => {
    await renderFamily('/family/members/m-guilherme');
    expect(await button('Sair da família')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
  });

  it('[RF-IDF-FAMILIA-006] C03 Remover administrador mantendo ao menos um: com dois administradores, um remove o outro', async () => {
    const state = await twoAdmins();
    await renderFamily('/family/members/m-marina1', { state });
    fireEvent.click(await button('Remover da família'));
    const box = await dialog();
    expect(box.textContent).toContain('Remover Marina da família?');
    fireEvent.click(within(box).getByRole('button', { name: 'Remover da família' }));
    await waitFor(() => expect(member(state, 'm-marina1')).toBeUndefined());
    expect(state.users.get('u-marina')?.familyId).toBeUndefined();
    expect(member(state, 'm-guilherme')?.role).toBe('admin');
  });

  it('[RF-IDF-FAMILIA-006] C04 Membro pendente: a ação equivalente é "Cancelar convite"', async () => {
    await renderFamily('/family/members/m-pedro2');
    expect(await button('Cancelar convite')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
  });

  it('[RF-IDF-FAMILIA-008] C04 Dependente com conta vinculada: "Sair da família" não aparece; só o responsável remove', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const { NOW } = await import('./harness.tsx');
    const state = createFakeState(() => NOW);
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia', email: 'lia@example.test', familyId: 'f-1' });
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-lia1')!.userId = 'u-lia';
    await renderFamily('/family/members/m-lia1', { state, as: 'u-lia' });
    expect((await screen.findAllByText('Lia (você)')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Sair da família' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
    // The service refuses it too (RN-IDF-FAMILIA-008): nothing changes.
    const { createFakeFamilyGateway } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    await expect(createFakeFamilyGateway(state).leaveFamily('f-1')).rejects.toMatchObject({ status: 409 });
    expect(member(state, 'm-lia1')?.userId).toBe('u-lia');
    cleanup();
    // The guardian can remove her.
    state.currentUserId = 'u-guilherme';
    await renderFamily('/family/members/m-lia1', { state });
    expect(await button('Remover da família')).toBeTruthy();
  });
});
