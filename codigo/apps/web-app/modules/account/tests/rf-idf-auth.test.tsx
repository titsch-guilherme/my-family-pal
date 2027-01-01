// @vitest-environment jsdom
import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpError, type HttpClient } from '@mfp/web-networking';
import { termsRefused } from '@mfp/web-runtime/device-storage';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeAccountGateway, createFakeAccountState } from '../src/adapters/outbound/fake-account-gateway.ts';
import { createAccountUseCases } from '../src/application/account-use-cases.ts';
import { createHttpAccountGateway } from '../src/adapters/outbound/http-account-gateway.ts';
import { CURRENT_TERMS_VERSION, legalVersions, termsInForce, type AccountContext } from '../src/domain/account.ts';
import type { AccountGateway } from '../src/domain/account-gateway.ts';
import accountModule from '../src/module.tsx';
import { renderAccount } from './harness.tsx';

afterEach(() => {
  cleanup();
  // The simulated session keeps the sign-out: without this, every test after one that signs out runs signed out.
  sessionStorage.clear();
  localStorage.clear();
});
const where = async () => (await screen.findByTestId('where')).textContent;
const withFamily = () => createFakeAccountState({ userId: 'u-1', displayName: 'Guilherme Silva', family: { familyId: 'f-1', name: 'Família de Guilherme', memberId: 'm-1' } });

describe('remote account', () => {
  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(accountModule, { id: 'account' })).toBe(accountModule);
  });
});

describe('RF-IDF-AUTH-005 Destino após o login', () => {
  it('[RF-IDF-AUTH-005] primeiro acesso vai para os termos', async () => {
    await renderAccount('/account/start', createFakeAccountState(null));
    expect(await screen.findByRole('heading', { name: 'Antes de começar' })).toBeTruthy();
  });

  it('[RF-IDF-AUTH-005] C03 conta sem família vai para "Criar sua família"', async () => {
    await renderAccount('/account/start');
    expect(await where()).toBe('/family/create');
  });

  it('[RF-IDF-AUTH-005] C01 conta com família vai para o início', async () => {
    await renderAccount('/account/start', withFamily());
    expect(await where()).toBe('/home');
  });

  // E2E journey 01 against dev (DIV-1182): the gateway answered 429 to a read, for the traffic of other journeys.
  const refusedOnce = (status: number) => {
    const { account } = withFamily();
    let reads = 0;
    return async () => {
      reads += 1;
      if (reads === 1) throw new HttpError({ kind: 'http', status, correlationId: 'test' });
      return account;
    };
  };

  it('[RF-IDF-AUTH-005] C01 leitura recusada por excesso de pedidos (429): tenta de novo sozinha e segue para o início', async () => {
    await renderAccount('/account/start', withFamily(), { getMyContext: refusedOnce(429) });
    expect(await screen.findByTestId('where', undefined, { timeout: 3000 })).toBeTruthy();
    expect(await where()).toBe('/home');
  });

  it('[RF-IDF-AUTH-005] C01 qualquer outra falha da leitura aparece na hora, com "Tentar de novo"', async () => {
    await renderAccount('/account/start', withFamily(), { getMyContext: refusedOnce(503) });
    expect(await screen.findByText('Não foi possível abrir sua conta')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await where()).toBe('/home');
  });
});

describe('[RF-IDF-SENHA-001] C02 termos aceitos em "Criar conta"', () => {
  const start = { pathname: '/account/start', state: { termsAccepted: true } };

  it('[RF-IDF-SENHA-001] C02 a conta é registrada com a versão em vigor, sem pedir os termos de novo', async () => {
    const { state } = await renderAccount(start, createFakeAccountState(null));
    expect(await where()).toBe('/family/create');
    expect(state.acceptedTerms).toBe(CURRENT_TERMS_VERSION);
    expect((await screen.findByTestId('where')).getAttribute('data-state')).toBe('{"accountCreated":true}');
  });

  it('[RF-IDF-AUTH-011] C01 outra versão em vigor antes de confirmar o código é pedida, nunca registrada sem ser vista (DIV-2765)', async () => {
    const { state } = await renderAccount(start, Object.assign(createFakeAccountState(null), { termsWithoutAccount: 'terms-0.2+privacy-0.1' }));
    expect(await screen.findByRole('heading', { name: 'Antes de começar' })).toBeTruthy();
    expect(state.acceptedTerms ?? null).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e criar conta' }));
    expect(await where()).toBe('/family/create');
    expect(state.acceptedTerms).toBe('terms-0.2+privacy-0.1');
  });

  it('[RF-IDF-SENHA-001] C02 se o registro falhar, a tela de termos aparece para tentar de novo', async () => {
    await renderAccount(start, createFakeAccountState(null), { registerUserAccount: async () => Promise.reject(new HttpError({ kind: 'http', status: 503, correlationId: 'test' })) });
    expect(await screen.findByRole('heading', { name: 'Antes de começar' })).toBeTruthy();
  });
});

describe('RF-IDF-AUTH-011 Aceitar termos no primeiro acesso', () => {
  it('[RF-IDF-AUTH-011] C01 aceitar cria a conta com a versão aceita', async () => {
    const { state } = await renderAccount('/account/terms', createFakeAccountState(null));
    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar e criar conta' }));
    expect(await where()).toBe('/family/create');
    expect(state.acceptedTerms).toBe(CURRENT_TERMS_VERSION);
    // "Criar sua família" is told the account was created on this visit, so it waits for a read model that is behind.
    expect((await screen.findByTestId('where')).getAttribute('data-state')).toBe('{"accountCreated":true}');
  });

  it('[RF-IDF-AUTH-011] C01 aceitar espera a leitura alcançar a conta nova antes de seguir', async () => {
    // Manual test of 2026-12-13 (B8): GetMyContext still answered 404 right after RegisterUserAccount, and the
    // person was sent back to the terms; only a second click went on.
    const account: AccountContext = { userId: 'u-1', displayName: 'Guilherme', family: null, termsAcceptedVersion: CURRENT_TERMS_VERSION };
    let registered = false;
    let readsAfter = 0;
    const gateway: AccountGateway = {
      getMyContext: async () => (registered && ++readsAfter > 2 ? account : null),
      readAccount: async () => ({ account: null }),
      registerUserAccount: async () => {
        registered = true;
      },
      deleteUserAccount: async () => undefined,
      changePassword: async () => undefined,
    };
    const waits: number[] = [];
    const next = await createAccountUseCases(gateway, async (ms) => void waits.push(ms)).acceptTerms(CURRENT_TERMS_VERSION);
    expect(next).toBe('create-family');
    expect(readsAfter).toBe(3);
    expect(waits).toHaveLength(2);
  });

  it('[RF-LND-LEGAL-002] C02 o link dos termos abre a página pública no idioma do app', async () => {
    await renderAccount('/account/terms', createFakeAccountState(null));
    const terms = await screen.findByRole('link', { name: /Termos de Uso/ });
    expect(terms.getAttribute('href')).toBe('/pt-br/terms/');
    expect(screen.getByRole('link', { name: /Política de Privacidade/ }).getAttribute('href')).toBe('/pt-br/privacy/');
  });

  it('[RF-IDF-AUTH-011] C02 recusar sai da conta e não cria nada', async () => {
    const { state, session } = await renderAccount('/account/terms', createFakeAccountState(null));
    expect(session.getSnapshot().status).toBe('authenticated');
    fireEvent.click(await screen.findByRole('button', { name: 'Não aceito' }));
    expect(await screen.findByText('Conta não criada')).toBeTruthy();
    expect(state.account).toBeNull();
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-IDF-AUTH-011] C02 "Voltar ao início" leva à entrada, onde quem usa senha também pode entrar', async () => {
    const { session } = await renderAccount('/account/terms', createFakeAccountState(null));
    const signIn = vi.spyOn(session, 'signIn');
    fireEvent.click(await screen.findByRole('button', { name: 'Não aceito' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Voltar ao início' }));
    expect(await where()).toBe('/auth/sign-in');
    expect(signIn).not.toHaveBeenCalled();
  });

  it('[RF-IDF-AUTH-011] C02 a marca da recusa fica na aba para a volta do logout do Cognito, e a tela a apaga', async () => {
    const { session } = await renderAccount('/account/terms', createFakeAccountState(null));
    let marked = false;
    const signOut = session.signOut;
    vi.spyOn(session, 'signOut').mockImplementation(async () => {
      marked = termsRefused.marked();
      await signOut();
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Não aceito' }));
    await screen.findByText('Conta não criada');
    expect(marked).toBe(true);
    expect(termsRefused.marked()).toBe(true);
    // The page left for the logout and opened again, signed out, where the shell brings it.
    cleanup();
    await renderAccount({ pathname: '/account/terms', state: { signedOut: true } }, createFakeAccountState(null));
    expect(await screen.findByText('Conta não criada')).toBeTruthy();
    expect(termsRefused.marked()).toBe(false);
  });
});

describe('RF-IDF-AUTH-008 Sair da conta', () => {
  it('[RF-IDF-AUTH-008] C01 sair pede confirmação e encerra a sessão', async () => {
    const { session } = await renderAccount('/account/profile');
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Sair da conta' }));
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
  });

  it('[RF-IDF-AUTH-008] C01 se a leitura da conta falha, o perfil avisa com "Tentar de novo" e volta quando a leitura volta', async () => {
    let down = true;
    await renderAccount('/account/profile', createFakeAccountState(), {
      getMyContext: async () => {
        if (down) throw new HttpError({ kind: 'http', status: 503, correlationId: 'test' });
        return { userId: 'u-guilherme', displayName: 'Guilherme', family: null };
      },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível abrir sua conta');
    // Nothing that depends on the account: neither the family line nor the deletion.
    expect(screen.queryByText('nenhuma ainda')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Excluir conta' })).toBeNull();
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText(/^Guilherme/)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Excluir conta' })).toBeTruthy();
  });

  it('[RF-IDF-AUTH-008] C01 sem ter lido a conta, dá para sair', async () => {
    const { session } = await renderAccount('/account/profile', createFakeAccountState(), {
      getMyContext: async () => Promise.reject(new HttpError({ kind: 'network', correlationId: 'test' })),
    });
    await screen.findByRole('alert');
    fireEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Sair da conta' }));
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
  });

  it('[RF-IDF-AUTH-008] com família, o perfil é o do membro', async () => {
    await renderAccount('/account/profile', withFamily());
    expect(await where()).toBe('/family/members/m-1');
  });
});

describe('RF-IDF-AUTH-010 Excluir conta', () => {
  it('[RF-IDF-MEMBRO-008] C03 sem família, Excluir conta fica na zona de perigo, com o que apaga', async () => {
    await renderAccount('/account/profile');
    const zone = await screen.findByRole('region', { name: 'Zona de perigo' });
    expect(within(zone).getByRole('button', { name: 'Excluir conta' })).toBeTruthy();
    expect(within(zone).getByText('Apaga a sua conta e os seus dados. Não dá para desfazer.')).toBeTruthy();
    expect(within(zone).queryByRole('button', { name: 'Sair da conta' })).toBeNull();
  });

  it('[RF-IDF-AUTH-010] C01 exclui após confirmação reforçada e sai', async () => {
    const { state, session } = await renderAccount('/account/profile');
    fireEvent.click(await screen.findByRole('button', { name: 'Excluir conta' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir minha conta' }));
    await waitFor(() => expect(state.account).toBeNull());
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-IDF-AUTH-010] C04 login antigo pede para entrar de novo', async () => {
    const state = createFakeAccountState();
    state.signedInSecondsAgo = 3600;
    await renderAccount('/account/profile', state);
    fireEvent.click(await screen.findByRole('button', { name: 'Excluir conta' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir minha conta' }));
    expect(await screen.findByText('Confirme que é você')).toBeTruthy();
    expect(state.account).not.toBeNull();
  });
});

describe('RF-IDF-AUTH-011 Nova versão dos termos', () => {
  const olderTerms = (family: boolean) =>
    createFakeAccountState({
      userId: 'u-1',
      displayName: 'Guilherme Silva',
      family: family ? { familyId: 'f-1', name: 'Família de Guilherme', memberId: 'm-1' } : null,
      termsAcceptedVersion: 'terms-0.0+privacy-0.0',
    });

  it('[RF-IDF-AUTH-011] C03 Nova versão dos termos: ao abrir o app, precisa aceitar a nova versão para continuar', async () => {
    const state = olderTerms(true);
    await renderAccount('/account/start', state);
    // Who already has an account is not told that it is about to be created (Termos `novaVersao`).
    expect(await screen.findByRole('heading', { name: 'Os termos mudaram' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Antes de começar' })).toBeNull();
    expect(screen.queryByTestId('where')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e continuar' }));
    // Accepted: the version in force is recorded and the person goes on to the family they already have.
    expect(await where()).toBe('/home');
    expect(state.acceptedTerms).toBe(CURRENT_TERMS_VERSION);
    expect(state.account?.termsAcceptedVersion).toBe(CURRENT_TERMS_VERSION);
  });

  it('[RF-IDF-AUTH-011] C03 Nova versão dos termos: recusar não deixa continuar', async () => {
    const state = olderTerms(false);
    const { session } = await renderAccount('/account/start', state);
    expect(session.getSnapshot().status).toBe('authenticated');
    fireEvent.click(await screen.findByRole('button', { name: 'Agora não (sair da conta)' }));
    // The account exists: back to the sign-in, without "Conta não criada".
    expect(await where()).toBe('/auth/sign-in');
    expect(screen.queryByText('Conta não criada')).toBeNull();
    expect(session.getSnapshot().status).toBe('anonymous');
    expect(state.account?.termsAcceptedVersion).toBe('terms-0.0+privacy-0.0');
  });

  it('[RF-IDF-AUTH-011] C03 se a leitura da conta falha, volta ao começo com "Tentar de novo", sem o texto do primeiro acesso', async () => {
    const state = olderTerms(false);
    const read = createFakeAccountGateway(state).getMyContext;
    let offline = true;
    await renderAccount('/account/terms', state, {
      getMyContext: async () => {
        if (offline) throw new Error('offline');
        return read();
      },
    });
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
    expect(screen.queryByRole('button', { name: 'Aceitar e criar conta' })).toBeNull();
    expect(state.acceptedTerms).toBeUndefined();
    offline = false;
    fireEvent.click(retry);
    expect(await screen.findByRole('heading', { name: 'Os termos mudaram' })).toBeTruthy();
  });

  it('[RF-IDF-AUTH-011] C03 com a versão vigente aceita, abrir o app não pede os termos de novo', async () => {
    await renderAccount('/account/start', createFakeAccountState({ userId: 'u-1', displayName: 'Guilherme Silva', family: null, termsAcceptedVersion: CURRENT_TERMS_VERSION }));
    expect(await where()).toBe('/family/create');
  });

  // cr01 IDF-003: the service says which version is in force; the bundled one is only a fallback.
  it('[RF-IDF-AUTH-011] C03 a versão em vigor vem do serviço: pede o aceite e envia a versão do serviço', async () => {
    const state = createFakeAccountState({
      userId: 'u-1',
      displayName: 'Guilherme Silva',
      family: { familyId: 'f-1', name: 'Família de Guilherme', memberId: 'm-1' },
      termsAcceptedVersion: CURRENT_TERMS_VERSION,
      currentTermsVersion: 'terms-0.2+privacy-0.2',
    });
    await renderAccount('/account/start', state);
    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar e continuar' }));
    expect(await where()).toBe('/home');
    expect(state.acceptedTerms).toBe('terms-0.2+privacy-0.2');
  });

  it('[RF-IDF-AUTH-011] C03 a versão aceita igual à do serviço não pede os termos, mesmo diferente da embarcada', async () => {
    await renderAccount(
      '/account/start',
      createFakeAccountState({ userId: 'u-1', displayName: 'Guilherme Silva', family: null, termsAcceptedVersion: 'terms-0.2+privacy-0.2', currentTermsVersion: 'terms-0.2+privacy-0.2' }),
    );
    expect(await where()).toBe('/family/create');
  });
});

// The terms screen says the version that accepting records (RN-LND-LEGAL-004, DIV-2842).
describe('RF-IDF-AUTH-011 Versão de cada documento', () => {
  const document = (name: string) => screen.findByRole('link', { name: new RegExp(name) });

  it('[RF-IDF-AUTH-011] C01 o primeiro acesso mostra a versão publicada, que é a aceita', async () => {
    const state = createFakeAccountState(null);
    await renderAccount('/account/start', state);
    expect((await document('Termos de Uso')).textContent).toContain(`Versão ${LEGAL.terms.version}`);
    expect((await document('Política de Privacidade')).textContent).toContain(`Versão ${LEGAL.privacy.version}`);
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e criar conta' }));
    await waitFor(() => expect(state.acceptedTerms).toBe(`terms-${LEGAL.terms.version}+privacy-${LEGAL.privacy.version}`));
  });

  it('[RF-IDF-AUTH-011] C01 sem conta, mostra e envia a versão que o serviço diz, mais nova que a embarcada (DIV-2765)', async () => {
    const state = { ...createFakeAccountState(null), termsWithoutAccount: 'terms-0.2+privacy-0.3' };
    await renderAccount('/account/start', state);
    expect((await document('Termos de Uso')).textContent).toContain('Versão 0.2');
    expect((await document('Política de Privacidade')).textContent).toContain('Versão 0.3');
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e criar conta' }));
    await waitFor(() => expect(state.acceptedTerms).toBe('terms-0.2+privacy-0.3'));
  });

  it('[RF-IDF-AUTH-011] C01 o 404 sem conta traz a versão em vigor, e sem ela vale a embarcada', async () => {
    const reading = (extra: object) =>
      createHttpAccountGateway({
        request: async () => {
          throw new HttpError({ kind: 'http', status: 404, correlationId: 'test', problem: { type: 'about:blank', title: 'x', status: 404, code: 'account-not-registered', ...extra } });
        },
      } as unknown as HttpClient).readAccount();
    expect(await reading({ currentTermsVersion: 'terms-0.2+privacy-0.2' })).toEqual({ account: null, currentTermsVersion: 'terms-0.2+privacy-0.2' });
    expect(termsInForce(await reading({}))).toBe(CURRENT_TERMS_VERSION);
  });

  it('[RF-IDF-AUTH-011] C03 a versão publicada com a tela aberta é mostrada antes de ser aceita', async () => {
    const state = createFakeAccountState({
      userId: 'u-1',
      displayName: 'Guilherme Silva',
      family: { familyId: 'f-1', name: 'Família de Guilherme', memberId: 'm-1' },
      termsAcceptedVersion: CURRENT_TERMS_VERSION,
      currentTermsVersion: 'terms-0.2+privacy-0.2',
    });
    await renderAccount('/account/start', state);
    expect((await document('Termos de Uso')).textContent).toContain('Versão 0.2');
    if (state.account) state.account = { ...state.account, currentTermsVersion: 'terms-0.3+privacy-0.2' };
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e continuar' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Uma versão nova entrou em vigor. Confira e aceite de novo.');
    await waitFor(async () => expect((await document('Termos de Uso')).textContent).toContain('Versão 0.3 · o que mudou está no início'));
    expect((await document('Política de Privacidade')).textContent).toContain('Versão 0.2');
    expect(state.acceptedTerms).toBeUndefined();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Aceitar e continuar' }).getAttribute('aria-busy')).not.toBe('true'));
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar e continuar' }));
    expect(await where()).toBe('/home');
    expect(state.acceptedTerms).toBe('terms-0.3+privacy-0.2');
  });

  it('[RF-IDF-AUTH-011] C03 a versão nova mostra o número de cada documento, como o serviço diz', async () => {
    await renderAccount(
      '/account/start',
      createFakeAccountState({ userId: 'u-1', displayName: 'Guilherme Silva', family: null, termsAcceptedVersion: CURRENT_TERMS_VERSION, currentTermsVersion: 'terms-0.3+privacy-0.2' }),
    );
    expect((await document('Termos de Uso')).textContent).toContain('Versão 0.3 · o que mudou está no início');
    expect((await document('Política de Privacidade')).textContent).toContain('Versão 0.2 · o que mudou está no início');
  });

  it('[RF-IDF-AUTH-011] C03 uma versão em outro formato não mostra um número errado', () => {
    expect(legalVersions('2')).toBeNull();
  });
});

describe('RF-IDF-AUTH-009 Login no web-app', () => {
  it('[RF-IDF-AUTH-009] C03 Mesma regra de destino: depois do login com Google no web-app o destino segue RF-IDF-AUTH-005', async () => {
    // The web-app sign-in returns to /account/start (shell/tests/app-shell.test.tsx), which routes by GetMyContext.
    await renderAccount('/account/start', createFakeAccountState(null));
    expect(await screen.findByRole('heading', { name: 'Antes de começar' })).toBeTruthy();
    cleanup();
    await renderAccount('/account/start');
    expect(await where()).toBe('/family/create');
    cleanup();
    await renderAccount('/account/start', withFamily());
    expect(await where()).toBe('/home');
  });
});
