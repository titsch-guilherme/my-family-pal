// @vitest-environment jsdom
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeAccountState } from '../src/adapters/outbound/fake-account-gateway.ts';
import { CURRENT_TERMS_VERSION } from '../src/domain/account.ts';
import accountModule from '../src/module.tsx';
import { renderAccount } from './harness.tsx';

afterEach(cleanup);
const where = async () => (await screen.findByTestId('where')).textContent;
const withFamily = () => createFakeAccountState({ userId: 'u-1', displayName: 'Guilherme Silva', family: { familyId: 'f-1', name: 'Família de Guilherme', memberId: 'm-1' } });

describe('remote account', () => {
  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(accountModule, { id: 'account' })).toBe(accountModule);
  });
});

describe('RF-IDF-AUTH-005 Destino após o login', () => {
  it('[RF-IDF-AUTH-005] C01 primeiro acesso vai para os termos', async () => {
    await renderAccount('/account/start', createFakeAccountState(null));
    expect(await screen.findByRole('heading', { name: 'Antes de começar' })).toBeTruthy();
  });

  it('[RF-IDF-AUTH-005] C02 conta sem família vai para "Criar sua família"', async () => {
    await renderAccount('/account/start');
    expect(await where()).toBe('/family/create');
  });

  it('[RF-IDF-AUTH-005] C03 conta com família vai para o início', async () => {
    await renderAccount('/account/start', withFamily());
    expect(await where()).toBe('/home');
  });
});

describe('RF-IDF-AUTH-011 Aceitar termos no primeiro acesso', () => {
  it('[RF-IDF-AUTH-011] C01 aceitar cria a conta com a versão aceita', async () => {
    const { state } = await renderAccount('/account/terms', createFakeAccountState(null));
    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar e criar conta' }));
    expect(await where()).toBe('/family/create');
    expect(state.acceptedTerms).toBe(CURRENT_TERMS_VERSION);
  });

  it('[RF-LND-LEGAL-002] C02 o link dos termos abre a página pública no idioma do app', async () => {
    await renderAccount('/account/terms', createFakeAccountState(null));
    const terms = await screen.findByRole('link', { name: /Termos de Uso/ });
    expect(terms.getAttribute('href')).toBe('/pt-br/terms/');
    expect(screen.getByRole('link', { name: /Política de Privacidade/ }).getAttribute('href')).toBe('/pt-br/privacy/');
  });

  it('[RF-IDF-AUTH-011] C02 recusar sai da conta e não cria nada', async () => {
    const { state, session } = await renderAccount('/account/terms', createFakeAccountState(null));
    fireEvent.click(await screen.findByRole('button', { name: 'Não aceito' }));
    expect(await screen.findByText('Conta não criada')).toBeTruthy();
    expect(state.account).toBeNull();
    expect(session.getSnapshot().status).toBe('anonymous');
  });
});

describe('RF-IDF-AUTH-008 Sair da conta', () => {
  it('[RF-IDF-AUTH-008] C01 sair pede confirmação e encerra a sessão', async () => {
    const { session } = await renderAccount('/account/profile');
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Sair da conta' }));
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
  });

  it('[RF-IDF-AUTH-008] com família, o perfil é o do membro', async () => {
    await renderAccount('/account/profile', withFamily());
    expect(await where()).toBe('/family/members/m-1');
  });
});

describe('RF-IDF-AUTH-010 Excluir conta', () => {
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
