// @vitest-environment jsdom
// RF-IDF-AUTH-010 C05 to C08: who the person is, confirmed with the current password or with Google (RN-IDF-SENHA-014).
import { DEV_USER } from '@mfp/web-auth/local';
import { HttpError } from '@mfp/web-networking';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, renderFamily } from './harness.tsx';

const PROFILE = '/family/members/m-guilherme';
const DELETE = 'Excluir conta e família';

/** The simulated session of an account with a password, with the toggle on (`?session=with-password`). */
beforeEach(() => sessionStorage.setItem('mfp.dev-session.password', '1'));
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});

const confirm = (password: string) => {
  fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: DELETE }));
};

async function atPassword(query = '') {
  history.replaceState(null, '', `/${query}`);
  const state = createFakeState(() => NOW);
  const fake = createFakeFamilyGateway(state);
  let recent = false;
  const { session } = await renderFamily(PROFILE, {
    state,
    gateway: {
      deleteUserAccount: async () => {
        if (!recent) throw new HttpError({ kind: 'http', status: 403, problem: { code: 'reauthentication-required' } as never, correlationId: 'c' });
        await fake.deleteUserAccount();
      },
    },
  });
  const { signInWithPassword } = session;
  const signIn = vi.spyOn(session, 'signInWithPassword').mockImplementation(async (...args) => {
    await signInWithPassword!(...args);
    recent = true;
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Excluir conta' }));
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: DELETE }));
  await screen.findByLabelText('Senha atual');
  return { session, signIn, deleted: () => !state.users.has('u-guilherme') };
}

describe('[RF-IDF-AUTH-010] a senha atual ao excluir a conta', () => {
  it('[RF-IDF-AUTH-010] C05 Conta com senha: pede a senha atual e, com a certa, exclui na hora e sai', async () => {
    const { signIn, session, deleted } = await atPassword();
    expect(screen.getByText('Para excluir a conta, digite a sua senha atual.')).toBeTruthy();
    expect((screen.getByRole('button', { name: DELETE }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Confirmar com o Google' })).toBeNull();
    confirm('minha frase de senha');
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
    expect(signIn).toHaveBeenCalledWith(DEV_USER.email, 'minha frase de senha', { reauthenticate: true });
    expect(deleted()).toBe(true);
  });

  it('[RF-IDF-AUTH-010] C05 "Esqueci minha senha" leva à recuperação e volta ao perfil', async () => {
    await atPassword();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' }).getAttribute('href')).toBe(`/auth/forgot-password?returnTo=${encodeURIComponent(PROFILE)}`);
  });

  it.each([
    ['wrong password', 'Senha atual incorreta.'],
    ['locked password', 'Muitas tentativas. Espere alguns minutos e tente de novo.'],
  ])('[RF-IDF-AUTH-010] C06 Senha atual errada na exclusão: %s não exclui, e editar a senha limpa o aviso', async (password, message) => {
    const { session, deleted } = await atPassword();
    confirm(password);
    expect(await screen.findByText(message)).toBeTruthy();
    expect(deleted()).toBe(false);
    expect(session.getSnapshot().status).toBe('authenticated');
    fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: 'outra' } });
    expect(screen.queryByText(message)).toBeNull();
  });

  it('[RF-IDF-AUTH-010] C06 sem conexão, a janela fecha e o perfil avisa', async () => {
    const { deleted } = await atPassword();
    confirm('offline password');
    expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível concluir. Verifique a conexão e tente de novo.');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(deleted()).toBe(false);
  });

  it('[RF-IDF-AUTH-010] C07 Conta com senha e com Google: escolhe entre a senha atual e o Google', async () => {
    const { session } = await atPassword('?session=with-both');
    const google = vi.spyOn(session, 'signIn').mockResolvedValue();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar com o Google' }));
    expect(screen.queryByLabelText('Senha atual')).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Entrar de novo' }));
    await waitFor(() => expect(google).toHaveBeenCalledWith({ returnTo: PROFILE, reauthenticate: true }));
  });

  it('[RF-IDF-AUTH-010] C08 Google recusado ou de outra conta: o perfil diz que a conta não foi excluída', async () => {
    await renderFamily({ pathname: PROFILE, state: { reauthRefused: true } });
    expect((await screen.findByRole('alert')).textContent).toBe('Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil.');
    expect(screen.getByRole('button', { name: 'Excluir conta' })).toBeTruthy();
  });
});
