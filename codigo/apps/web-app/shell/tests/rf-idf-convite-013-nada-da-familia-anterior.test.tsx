// @vitest-environment jsdom
// The whole app, with every real module, for whoever changes of family or of account by an invite (DIV-2772, ADR-0038,
// RN-IDF-AUTH-007): nothing of the previous one shows, and nothing of it stays in memory, in the cache or in a draft.
// The modules come from `MODULE_IDS`, so a new one is in this test from its first day.
import { createCognitoSessionProvider } from '@mfp/web-auth';
import { parseRuntimeConfig } from '@mfp/web-config';
import type { ConsentStore } from '@mfp/web-consent';
import { MODULE_IDS, MODULE_MOUNTS, type ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';

const moduleOf = async (id: ModuleId) => ((await import(`../../modules/${id}/src/module.tsx`)) as { default: FeatureModule }).default;

const TOKEN = 'abcdefghijklmnopqrstuvwx';
/** Everything the previous family or person has carries this word: one occurrence anywhere is a leak. */
const PREVIOUS = /zimbro/i;

const familyOf = (who: 'zimbro' | 'nova') => ({
  familyId: `family-${who}`,
  name: `Família ${who}`,
  memberId: `member-${who}`,
  members: [`member-${who}`, `child-${who}`].map((memberId, i) => ({
    memberId,
    displayName: `${i === 0 ? 'Ana' : 'Filho'} ${who}`,
    kind: i === 0 ? 'adult' : 'dependent',
    role: i === 0 ? 'admin' : null,
    status: 'active',
    hasAccount: i === 0,
    isSelf: i === 0,
    guardianMemberIds: [],
  })),
});

const jwt = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;
const tokens = (userId: string) => ({
  accessToken: jwt({ sub: userId, 'mfp:uid': userId }),
  idToken: jwt({ sub: userId, email: `${userId}@example.test`, 'cognito:username': userId }),
  expiresIn: 3600,
});

interface Person {
  readonly userId: string;
  family: 'zimbro' | 'nova' | null;
  removedFrom?: string;
}

/** The services, as far as the screens need to open: who the person is and their family. Every other read is empty. */
function server(person: Person | null, invite: 'adult' | 'link' = 'adult') {
  const state = { person, next: null as Person | null, asked: [] as string[], accepts: true as boolean | 'already' };
  const problem = (status: number, code: string) => Response.json({ type: 'about:blank', title: code, status, code }, { status, headers: { 'content-type': 'application/problem+json' } });
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const url = new URL(String(input instanceof Request ? input.url : input), 'http://localhost');
    const name = url.pathname.split('/').at(-1)!;
    if (url.pathname.includes('/auth/v1/')) {
      if (name === 'logout') return ((state.person = null), new Response(null, { status: 204 }));
      if (name === 'password') state.person = state.next;
      return state.person ? Response.json(tokens(state.person.userId)) : new Response('{}', { status: 401 });
    }
    state.asked.push(`${decodeURIComponent(url.pathname + url.search)} ${typeof init?.body === 'string' ? init.body : ''}`);
    if (name === 'GetFeatureFlags') return Response.json({ flags: { 'auth.password-sign-in.enabled': true } });
    if (name === 'GetInvitePreview') return Response.json({ state: 'valid', type: invite, familyName: 'Família nova', inviterFirstName: 'Bia', invitedName: 'Convidado' });
    if (!state.person) return problem(401, 'unauthorized');
    const family = state.person.family ? familyOf(state.person.family) : null;
    if (name === 'AcceptInvite') {
      if (state.accepts === 'already') return problem(409, 'already-member-of-this-family');
      if (!state.accepts) return problem(503, 'unavailable');
      state.person.family = 'nova';
      return Response.json({ result: { familyId: 'family-nova', memberId: 'member-nova' } });
    }
    if (name === 'LeaveFamily') return ((state.person.family = null), Response.json({ result: {} }));
    if (name === 'CreateFamily') {
      delete state.person.removedFrom;
      state.person.family = 'nova';
      return Response.json({ result: { familyId: 'family-nova', memberId: 'member-nova' } });
    }
    if (name === 'GetMyContext') {
      return Response.json({
        userId: state.person.userId,
        displayName: 'Pessoa',
        family: family && { familyId: family.familyId, name: family.name, memberId: family.memberId, kind: 'adult', role: 'admin' },
        guardianOf: [],
        ...(state.person.removedFrom ? { removedFromFamilyName: state.person.removedFrom } : {}),
        termsAcceptedVersion: '9999-12-31',
        currentTermsVersion: '9999-12-31',
      });
    }
    if (!family) return problem(403, 'not-a-family-member');
    const asksFor = url.searchParams.get('familyId');
    if (asksFor && asksFor !== family.familyId) return problem(403, 'not-a-family-member');
    if (name === 'GetFamily') return Response.json({ familyId: family.familyId, name: family.name, adminMemberIds: [family.memberId, 'another-admin'], activeMemberCount: 2 });
    if (name === 'GetMemberProfile') return Response.json({ ...family.members.find(({ memberId }) => memberId === url.searchParams.get('memberId')), guardians: [] });
    if (name === 'ListFamilyMembers') return Response.json({ items: family.members, nextToken: null });
    if (name === 'GetTaskBoard') return Response.json({ days: [] });
    if (/Calendar/.test(name)) return Response.json({ entries: [], items: [], accounts: [], links: [], nextToken: null });
    if (/^(List|Search)/.test(name)) return Response.json({ items: [], nextToken: null });
    return problem(404, 'not-found');
  };
  return { state, fetch };
}

/** One page load of the app, with what it drew since. */
async function load({ fetch }: ReturnType<typeof server>, path: string) {
  vi.stubGlobal('fetch', fetch);
  window.history.replaceState(null, '', `/app${path}`);
  const navigated: string[] = [];
  let late = 0;
  const session = createCognitoSessionProvider({
    domain: 'https://auth.example.test',
    region: 'us-east-1',
    clientId: 'c',
    redirectUri: 'http://localhost/app/auth/callback',
    logoutUri: 'http://localhost/app/',
    scopes: ['openid'],
    tokenHandlerUrl: 'http://localhost/api/auth/v1',
    now: () => Date.now() + late,
    navigate: (url) => void navigated.push(url),
    fetch,
  });
  await session.initialize();
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), { app: 'web-app', origin: 'http://localhost', session, fetch });
  const registry = createRemoteRegistry({ loader: { load: moduleOf }, configured: MODULE_IDS });
  await registry.preloadAll();
  const consentStore = { read: () => ({ analytics: false }), write: () => undefined } as unknown as ConsentStore;
  const reload = vi.fn();
  const view = render(
    <WebRuntimeProvider runtime={runtime}>
      <App registry={registry} basePath="/app/" locale="pt-BR" consentStore={consentStore} reload={reload} />
    </WebRuntimeProvider>,
  );
  /** Every text and link the page had, even for one frame. */
  const drawn: string[] = [];
  const look = () => void drawn.push(view.container.ownerDocument.body.innerHTML);
  const observer = new MutationObserver(look);
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  const expire = async () => {
    late += 3_600_000;
    await act(session.getAccessToken);
  };
  return { runtime, reload, navigated, drawn, look, expire };
}

/** As a link of the app would: the page stays. */
const go = async (path: string) => {
  await act(async () => {
    window.history.pushState(null, '', `/app${path}`);
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  });
};
const settled = (runtime: Awaited<ReturnType<typeof load>>['runtime']) =>
  act(() => vi.waitFor(() => expect(runtime.queryClient.isFetching()).toBe(0), { timeout: 15_000, interval: 10 }));

const MOUNTS = MODULE_IDS.flatMap((id) => MODULE_MOUNTS[id]).filter((mount) => mount !== 'invite');
const visitEveryModule = async (runtime: Awaited<ReturnType<typeof load>>['runtime']) => {
  for (const mount of MOUNTS) {
    await go(`/${mount}`);
    await settled(runtime);
  }
};

/** What the page still has of the previous one in the cache. A read without an answer has only ids in its key. */
const held = (runtime: Awaited<ReturnType<typeof load>>['runtime']) =>
  runtime.queryClient
    .getQueryCache()
    .getAll()
    .filter(({ queryKey, state }) => state.data !== undefined && PREVIOUS.test(JSON.stringify([queryKey, state.data ?? null])))
    .map(({ queryKey }) => queryKey);
const stored = () => [localStorage, sessionStorage].flatMap((storage) => Object.entries({ ...storage })).filter((entry) => PREVIOUS.test(entry.join(' ')));

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('mfp.onboarding.seen', '{"v":1}');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A question to the assistant, which stays in the conversation of the page. */
const askTheAssistant = async () => {
  await go('/assistant');
  fireEvent.change(await screen.findByRole('textbox', { name: 'Mensagem para o assistente' }), { target: { value: 'Pergunta zimbro' } });
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
  await screen.findByText('Pergunta zimbro');
};
/** A half-written recipe, which the browser keeps for when the person comes back. */
const writeARecipe = async () => {
  await go('/recipes/new');
  fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bolo zimbro' } });
};

const expectNothingOfThePrevious = (page: Awaited<ReturnType<typeof load>>) => {
  page.look();
  expect(page.drawn.filter((html) => PREVIOUS.test(html)).map((html) => html.slice(Math.max(0, html.search(PREVIOUS) - 200), html.search(PREVIOUS) + 40))).toEqual([]);
  expect(held(page.runtime)).toEqual([]);
  expect(stored()).toEqual([]);
};

vi.setConfig({ testTimeout: 30_000 });

describe('[RF-IDF-CONVITE-013] Nada da família anterior depois de trocar de família', () => {
  it('[RF-IDF-CONVITE-013] C02 pelo convite, sem recarregar a página', async () => {
    const backend = server({ userId: 'ana', family: 'zimbro' });
    const page = await load(backend, '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await writeARecipe();
    // The family really was all over the page.
    expect(held(page.runtime).length).toBeGreaterThan(MODULE_IDS.length);
    expect(stored()).not.toEqual([]);

    await go(`/invite/${TOKEN}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família atual e aceitar' }));
    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getAllByRole('button').at(-1)!);
    await waitFor(() => expect(window.location.pathname).toBe('/app/home'));
    page.drawn.length = 0;
    backend.state.asked.length = 0;
    await settled(page.runtime);

    await visitEveryModule(page.runtime);
    await go('/recipes/new');
    await settled(page.runtime);
    expectNothingOfThePrevious(page);
    expect(backend.state.asked.filter((request) => PREVIOUS.test(request))).toEqual([]);
    // Whose browser this is stays written: the next account that comes erases what this one keeps from now on.
    expect(localStorage.getItem('mfp.account')).toContain('ana');
    expect(page.reload).not.toHaveBeenCalled();
  });

  it('[RF-IDF-CONVITE-013] C02 os destinos da navegação não levam de volta ao que era da família anterior', async () => {
    const page = await load(server({ userId: 'ana', family: 'zimbro' }), '/goals/goal-zimbro?member=child-zimbro');
    await settled(page.runtime);
    await go(`/invite/${TOKEN}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família atual e aceitar' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getAllByRole('button').at(-1)!);
    await waitFor(() => expect(window.location.pathname).toBe('/app/home'));
    await settled(page.runtime);
    expect(Array.from(document.querySelectorAll('nav a'), (link) => link.getAttribute('href')).filter((href) => PREVIOUS.test(href ?? ''))).toEqual([]);
  });

  it.each([
    ['removida por outra pessoa', '/family', 'Família zimbro'],
    ['saindo por outro aparelho, com o Assistente aberto', '/assistant', undefined],
  ])('[RF-IDF-FAMILIA-008] C01 %s, e criando outra', async (_how, at, removedFrom) => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const page = await load(server(person), '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await writeARecipe();
    Object.assign(person, { family: null, ...(removedFrom ? { removedFrom } : {}) });
    await go(at);
    await act(() => page.runtime.queryClient.invalidateQueries({ queryKey: ['family', 'context'] }));
    await settled(page.runtime);
    await go('/family/create');
    fireEvent.click(await screen.findByRole('button', { name: 'Criar família' }));
    await waitFor(() => expect(window.location.pathname).toBe('/app/home'));
    page.drawn.length = 0;
    await settled(page.runtime);
    await visitEveryModule(page.runtime);
    await go('/recipes/new');
    await settled(page.runtime);
    expectNothingOfThePrevious(page);
  });

  it('[RF-IDF-CONVITE-013] C02 trocada noutra aba: esta larga a anterior na leitura seguinte', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const backend = server(person);
    const page = await load(backend, '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await go('/home');
    person.family = 'nova';
    await act(() => page.runtime.queryClient.invalidateQueries({ queryKey: ['family', 'context'] }));
    await settled(page.runtime);
    page.drawn.length = 0;
    backend.state.asked.length = 0;
    await visitEveryModule(page.runtime);
    page.look();
    expect(page.drawn.filter((html) => PREVIOUS.test(html))).toEqual([]);
    // The Home was open: what it was reading by the old ids started again, and answered nothing of them.
    expect(held(page.runtime).filter((queryKey) => PREVIOUS.test(JSON.stringify(page.runtime.queryClient.getQueryData(queryKey))))).toEqual([]);
    expect(backend.state.asked.filter((request) => PREVIOUS.test(request))).toEqual([]);
  });
});

/** The tab comes to the front: TanStack Query reads again what is on the screen. */
const focus = async (page: Awaited<ReturnType<typeof load>>) => {
  await act(async () => void window.dispatchEvent(new Event('visibilitychange')));
  await settled(page.runtime);
};

describe('[RF-IDF-CONVITE-013] A família trocada noutra aba ou noutro aparelho, com esta página aberta', () => {
  it('[RF-IDF-CONVITE-013] C02 a aba antiga não apaga o que a outra já guardou da família nova', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const page = await load(server(person), '/home');
    await settled(page.runtime);
    sessionStorage.setItem('mfp.recipes.draft.new', '{"name":"Bolo zimbro"}');
    person.family = 'nova';
    // What the other tab left in the storage they share, which says whose it is.
    localStorage.setItem('mfp.family', 'family-nova');
    localStorage.setItem('mfp.menu.plan.family-nova.member-nova.2027-01-04', '{}');
    localStorage.setItem('mfp.tasks.timer', '{}');
    await focus(page);
    expect(Object.keys({ ...localStorage })).toEqual(expect.arrayContaining(['mfp.account', 'mfp.menu.plan.family-nova.member-nova.2027-01-04', 'mfp.tasks.timer']));
    expect(stored()).toEqual([]);
  });

  it('[RF-IDF-CONVITE-013] C02 o que ficou guardado da anterior sai também quando a página só abre depois da troca', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    await settled((await load(server(person), '/home')).runtime);
    cleanup();
    localStorage.setItem('mfp.menu.plan.family-zimbro.member-zimbro.2027-01-04', '{}');
    person.family = 'nova';
    const page = await load(server(person), '/home');
    await settled(page.runtime);
    expectNothingOfThePrevious(page);
  });

  it('[RF-IDF-CONVITE-013] C02 a conversa aberta na tela sai assim que a troca é percebida', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const page = await load(server(person), '/home');
    await askTheAssistant();
    person.family = 'nova';
    await focus(page);
    page.drawn.length = 0;
    expectNothingOfThePrevious(page);
  });

  it('[RF-IDF-CONVITE-013] C02 e o formulário aberto também', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const page = await load(server(person), '/home');
    await writeARecipe();
    person.family = 'nova';
    await focus(page);
    expect(screen.queryByDisplayValue('Bolo zimbro')).toBeNull();
    page.drawn.length = 0;
    expectNothingOfThePrevious(page);
  });

  it('[RF-IDF-CONVITE-013] C02 basta que um módulo qualquer leia o contexto', async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const page = await load(server(person), '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    person.family = 'nova';
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now + 31_000);
    await go('/goals');
    await settled(page.runtime);
    await go('/assistant');
    await settled(page.runtime);
    clock.mockRestore();
    page.drawn.length = 0;
    expectNothingOfThePrevious(page);
  });
});

describe('[RF-IDF-CONVITE-013] O que a pessoa já fez na família nova fica', () => {
  afterEach(() => vi.restoreAllMocks());
  const later = (ms: number) => {
    const clock = Date.now.bind(Date);
    vi.spyOn(Date, 'now').mockImplementation(() => clock() + ms);
  };

  it('[RF-IDF-CONVITE-013] C02 quando o serviço demora a saber do aceite', { timeout: 60_000 }, async () => {
    const person: Person = { userId: 'ana', family: 'zimbro' };
    const backend = server(person);
    let behind = false;
    const fetch: typeof globalThis.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      if (!behind || !url.includes('GetMyContext')) {
        const answer = await backend.fetch(input, init);
        if (url.includes('AcceptInvite')) behind = true;
        return answer;
      }
      person.family = 'zimbro';
      const answer = backend.fetch(input, init);
      person.family = 'nova';
      return answer;
    };
    const page = await load({ ...backend, fetch }, '/home');
    await settled(page.runtime);
    await go(`/invite/${TOKEN}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família atual e aceitar' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getAllByRole('button').at(-1)!);
    await waitFor(() => expect(window.location.pathname).toBe('/app/home'), { timeout: 30_000 });
    await settled(page.runtime);
    behind = false;
    await go('/recipes/new');
    await settled(page.runtime);
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bolo da casa' } });
    later(40_000);
    await focus(page);
    expect(screen.queryByDisplayValue('Bolo da casa')).not.toBeNull();
    expect(sessionStorage.getItem('mfp.recipes.draft.new')).toContain('Bolo da casa');
  });

  it('[RF-IDF-CONVITE-013] C02 quando entrou por outra janela e o módulo Família ainda guarda a resposta antiga', async () => {
    const person: Person = { userId: 'ana', family: null };
    const page = await load(server(person), '/family/preferences');
    await settled(page.runtime);
    person.family = 'nova';
    localStorage.setItem('mfp.family', 'family-nova');
    localStorage.setItem('mfp.tasks.timer', '{}');
    later(31_000);
    await go('/goals');
    await settled(page.runtime);
    await go('/family');
    await settled(page.runtime);
    expect(localStorage.getItem('mfp.tasks.timer')).toBe('{}');
  });
});

describe('[RF-IDF-AUTH-008] "Entrar com outra conta" no convite', () => {
  const askForAnotherAccount = async () => {
    const backend = server({ userId: 'ana-zimbro', family: 'zimbro' }, 'link');
    const page = await load(backend, '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await writeARecipe();
    await go(`/invite/${TOKEN}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Entrar com outra conta Google' }));
    // One page to go to: with two, the browser drops the first, and the sign-out of the managed login never happened (DIV-2780).
    await waitFor(() => expect(page.navigated).toHaveLength(1));
    const login = new URL(page.navigated[0]!);
    expect(login.pathname).toBe('/oauth2/authorize');
    expect(login.searchParams.get('prompt')).toBe('login select_account');
    await screen.findByRole('button', { name: /Entrar com Google/ });
    page.drawn.length = 0;
    return { backend, page };
  };

  it('[RF-IDF-AUTH-008] C01 quem volta da página de login sem entrar não vê nada de quem saiu', async () => {
    // The browser gives back the page as it was, with its memory (back-forward cache).
    const { page } = await askForAnotherAccount();
    await visitEveryModule(page.runtime);
    await screen.findByRole('form', { name: 'Entrar com e-mail' });
    expectNothingOfThePrevious(page);

    // Or loads it again.
    cleanup();
    const again = await load(server(null), `/invite/${TOKEN}`);
    await screen.findByRole('button', { name: /Entrar com Google/ });
    await visitEveryModule(again.runtime);
    expectNothingOfThePrevious(again);
  });

  /** Google sends the person back without a session, on a new page load. */
  const comeBackWith = async (error: string) => {
    const { page } = await askForAnotherAccount();
    const state = new URL(page.navigated[0]!).searchParams.get('state');
    cleanup();
    return load(server(null, 'link'), `/auth/callback?error=${error}&state=${state}`);
  };
  const expectToAskTheAccount = async ({ navigated }: Awaited<ReturnType<typeof load>>) => {
    fireEvent.click(await screen.findByRole('button', { name: /Entrar com Google/ }));
    await waitFor(() => expect(navigated).toHaveLength(1));
    expect(new URL(navigated[0]!).searchParams.get('prompt')).toBe('login select_account');
  };

  it('[RF-IDF-AUTH-007] C01 quem cancela no Google volta ao convite sem erro, e o login ainda pergunta a conta', async () => {
    const page = await comeBackWith('access_denied');
    await screen.findByRole('button', { name: /Entrar com Google/ });
    expect(window.location.pathname).toBe(`/app/invite/${TOKEN}`);
    expect(screen.queryByRole('alert')).toBeNull();
    expectNothingOfThePrevious(page);
    await expectToAskTheAccount(page);
  });

  it('[RF-IDF-AUTH-007] C02 o login falhou: "Tentar de novo" volta ao convite', async () => {
    const page = await comeBackWith('server_error');
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível concluir o login');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await expectToAskTheAccount(page);
    expect(window.location.pathname).toBe(`/app/invite/${TOKEN}`);
  });

  it('[RF-IDF-AUTH-008] C01 a outra conta entra e não vê nada de quem saiu', async () => {
    const { backend, page } = await askForAnotherAccount();
    backend.state.next = { userId: 'bia', family: 'nova' };
    await go('/home');
    fireEvent.change(await screen.findByLabelText('E-mail'), { target: { value: 'bia@example.test' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'uma-senha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com e-mail' }));
    await waitFor(() => expect(page.reload).toHaveBeenCalled());
    expectNothingOfThePrevious(page);

    cleanup();
    const again = await load(backend, '/home');
    await visitEveryModule(again.runtime);
    await go('/recipes/new');
    await settled(again.runtime);
    expectNothingOfThePrevious(again);
  });

  /** The Back button of the browser, which keeps the entries of the previous person. */
  const back = async (runtime: Awaited<ReturnType<typeof load>>['runtime']) => {
    await act(async () => {
      const arrived = new Promise((resolve) => window.addEventListener('popstate', resolve, { once: true }));
      window.history.back();
      await arrived;
    });
    await settled(runtime);
  };
  const enterAs = async (person: Person, backend: ReturnType<typeof server>) => {
    backend.state.next = person;
    fireEvent.change(await screen.findByLabelText('E-mail'), { target: { value: 'bia@example.test' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'uma-senha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com e-mail' }));
  };

  it('[RF-IDF-AUTH-008] C01 a outra conta entra pelo convite, não aceita e toca em voltar', async () => {
    const { backend, page } = await askForAnotherAccount();
    fireEvent.click(await screen.findByRole('link', { name: 'Entrar com e-mail e aceitar' }));
    backend.state.accepts = false;
    await enterAs({ userId: 'bia', family: null }, backend);
    await waitFor(() => expect(page.reload).toHaveBeenCalled());
    expectNothingOfThePrevious(page);
    const { pathname, search } = window.location;
    expect(pathname).toBe(`/app/invite/${TOKEN}`);

    cleanup();
    const again = await load(backend, `${pathname.slice('/app'.length)}${search}`);
    await screen.findByRole('button', { name: 'Vincular conta' });
    // The sign-in, the invite, the recipe, the assistant and the last modules of the previous person.
    for (let i = 0; i < 7; i += 1) await back(again.runtime);
    expectNothingOfThePrevious(again);
  });

  it('[RF-IDF-AUTH-008] C01 a sessão termina com o convite aberto e a pessoa toca em voltar', async () => {
    const backend = server({ userId: 'ana-zimbro', family: 'zimbro' });
    const page = await load(backend, '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await go(`/invite/${TOKEN}`);
    // The notice and the question over it name the family.
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família atual e aceitar' }));
    expect((await screen.findByRole('alertdialog')).textContent).toMatch(PREVIOUS);
    backend.state.person = null;
    await page.expire();
    await screen.findByRole('button', { name: /Entrar com Google/ });
    page.drawn.length = 0;
    page.look();
    await back(page.runtime);
    await screen.findByRole('form', { name: 'Entrar com e-mail' });
    page.look();
    expect(page.drawn.filter((html) => PREVIOUS.test(html))).toEqual([]);

    // Someone else comes in from there.
    await enterAs({ userId: 'bia', family: 'nova' }, backend);
    await waitFor(() => expect(page.reload).toHaveBeenCalled());
    expectNothingOfThePrevious(page);
  });

  /** "Sair da conta" on another tab: the cookie they share goes, and so does the shared storage. */
  const signOutOnAnotherTab = async (backend: ReturnType<typeof server>) => {
    backend.state.person = null;
    for (const key of Object.keys(localStorage)) if (key.startsWith('mfp.') && key !== 'mfp.onboarding.seen') localStorage.removeItem(key);
    await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: 'mfp.account', newValue: null })));
  };

  it('[RF-IDF-AUTH-008] C01 a pessoa sai da conta em outra aba: o convite aberto nesta volta a pedir o login', async () => {
    const backend = server({ userId: 'ana-zimbro', family: 'zimbro' });
    const page = await load(backend, '/home');
    await visitEveryModule(page.runtime);
    await askTheAssistant();
    await writeARecipe();
    await go(`/invite/${TOKEN}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família atual e aceitar' }));
    expect((await screen.findByRole('alertdialog')).textContent).toMatch(PREVIOUS);

    await signOutOnAnotherTab(backend);
    await screen.findByRole('button', { name: /Entrar com Google/ });
    expect(window.location.pathname).toBe(`/app/invite/${TOKEN}`);
    page.drawn.length = 0;
    await visitEveryModule(page.runtime);
    expectNothingOfThePrevious(page);
  });

  it('[RF-IDF-AUTH-008] C01 em outra aba a pessoa só trocou de família: a sessão desta continua', async () => {
    const backend = server({ userId: 'ana-zimbro', family: 'zimbro' });
    const page = await load(backend, `/invite/${TOKEN}`);
    await screen.findByRole('button', { name: 'Sair da família atual e aceitar' });
    await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: 'mfp.account', newValue: null })));
    await settled(page.runtime);
    expect(page.runtime.session.getSnapshot().status).toBe('authenticated');
    await screen.findByRole('button', { name: 'Sair da família atual e aceitar' });
  });

  it('[RF-IDF-AUTH-008] C01 a sessão termina com "Você já faz parte desta família" na tela: o convite volta a pedir o login', async () => {
    const backend = server({ userId: 'ana', family: null });
    const page = await load(backend, `/invite/${TOKEN}`);
    backend.state.accepts = 'already';
    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar convite' }));
    await screen.findByText('Você já faz parte desta família');
    backend.state.person = null;
    await page.expire();
    await screen.findByRole('button', { name: /Entrar com Google/ });
    expect(screen.queryByText('Você já faz parte desta família')).toBeNull();
  });

  it('[RF-IDF-AUTH-008] C01 as telas de entrada abaixo do convite não guardam o que a pessoa anterior digitou nem a família que ela deixou', async () => {
    const backend = server({ userId: 'ana-zimbro', family: 'zimbro' });
    const page = await load(backend, '/home');
    await go('/account/change-password');
    fireEvent.change(await screen.findByLabelText('Senha atual'), { target: { value: 'senha-zimbro' } });
    fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: 'nova-zimbro' } });
    // Out of the family, on this same page: "Criar sua família" says which one.
    await go('/family/members/member-zimbro');
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da família' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getAllByRole('button').at(-1)!);
    await waitFor(() => expect(window.location.pathname).toBe('/app/family/create'));
    await screen.findByText(/Família zimbro/);
    await go(`/invite/${TOKEN}`);
    await screen.findByRole('button', { name: 'Aceitar convite' });
    backend.state.person = null;
    await page.expire();
    fireEvent.click(await screen.findByRole('link', { name: 'Entrar com e-mail e aceitar' }));
    page.drawn.length = 0;
    backend.state.accepts = false;
    await enterAs({ userId: 'bia', family: null }, backend);
    await waitFor(() => expect(page.reload).toHaveBeenCalled());
    expectNothingOfThePrevious(page);

    cleanup();
    const { pathname, search } = window.location;
    const again = await load(backend, `${pathname.slice('/app'.length)}${search}`);
    await screen.findByRole('button', { name: 'Aceitar convite' });
    const passed: string[] = [];
    // The invite, "Criar sua família", the password form and the Home.
    for (let i = 0; i < 4; i += 1) {
      await back(again.runtime);
      passed.push(window.location.pathname);
      expect(Array.from(document.querySelectorAll('input'), (input) => input.value).filter((value) => PREVIOUS.test(value))).toEqual([]);
    }
    expect(passed).toEqual(expect.arrayContaining(['/app/family/create', '/app/account/change-password']));
    expectNothingOfThePrevious(again);
  });
});
