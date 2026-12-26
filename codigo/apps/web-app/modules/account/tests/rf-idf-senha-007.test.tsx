// @vitest-environment jsdom
// RF-IDF-SENHA-007: "Trocar senha", from the profile of an account with a password.
import { DEV_USER } from '@mfp/web-auth/local';
import { HttpError, type HttpClient } from '@mfp/web-networking';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createHttpAccountGateway } from '../src/adapters/outbound/http-account-gateway.ts';
import type { AccountGateway } from '../src/domain/account-gateway.ts';
import { renderAccount } from './harness.tsx';

const CURRENT = 'minha frase de senha';
const NEXT = 'outra frase de senha';

/** The simulated session of an account with a password, with the toggle on (`?session=with-password`). */
beforeEach(() => sessionStorage.setItem('mfp.dev-session.password', '1'));
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const refusal = (status: number, code: string) => new HttpError({ kind: 'http', status, correlationId: 'c', problem: { type: 'about:blank', title: code, status, code } });

async function open(changePassword: AccountGateway['changePassword'] = async () => undefined) {
  const change = vi.fn(changePassword);
  const { session } = await renderAccount('/account/change-password', undefined, { changePassword: change });
  await screen.findByRole('heading', { name: 'Trocar senha' });
  return { change, signIn: vi.spyOn(session, 'signInWithPassword') };
}

function save(current: string, next: string) {
  fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: current } });
  fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: next } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
}

it('[RF-IDF-SENHA-007] C01 Item no perfil: a conta com senha vê "Trocar senha" no próprio perfil', async () => {
  await renderAccount('/account/profile');
  expect((await screen.findByRole('link', { name: 'Trocar senha' })).getAttribute('href')).toBe('/account/change-password');
  expect(screen.getByText('E-mail e senha')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Excluir conta' })).toBeTruthy();
});

it('[RF-IDF-SENHA-007] C02 Conta só com Google: sem o item, e o endereço da tela volta ao perfil', async () => {
  sessionStorage.clear();
  await renderAccount('/account/change-password');
  expect(await screen.findByText('Conta Google')).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'Trocar senha' })).toBeNull();
});

it('[RF-IDF-SENHA-007] C03 Trocar: confere a atual, troca, entra de novo com a nova e volta ao perfil com o aviso', async () => {
  const { change, signIn } = await open();
  save(CURRENT, NEXT);
  expect(await screen.findByText('Senha trocada. Saímos da sua conta nos outros aparelhos.')).toBeTruthy();
  expect(change.mock.calls).toEqual([[CURRENT, NEXT]]);
  expect(signIn.mock.calls).toEqual([
    [DEV_USER.email, CURRENT],
    [DEV_USER.email, NEXT],
  ]);
  expect(signIn.mock.invocationCallOrder[1]!).toBeGreaterThan(change.mock.invocationCallOrder[0]!);
  expect(screen.getByRole('link', { name: 'Trocar senha' })).toBeTruthy();
});

it('[RF-IDF-SENHA-007] C03 o segundo toque em "Salvar" não troca de novo', async () => {
  let answer = () => undefined as void;
  const { change } = await open(() => new Promise((resolve) => (answer = resolve)));
  save(CURRENT, NEXT);
  const busy = await screen.findByRole('button', { name: 'Salvando…' });
  await waitFor(() => expect(change).toHaveBeenCalledTimes(1));
  fireEvent.click(busy);
  answer();
  await screen.findByText('Senha trocada. Saímos da sua conta nos outros aparelhos.');
  expect(change).toHaveBeenCalledTimes(1);
});

it('[RF-IDF-SENHA-007] C04 Senha atual errada: a mensagem fica no campo e nada muda', async () => {
  const { change } = await open();
  save('wrong password', NEXT);
  expect(await screen.findByText('Senha atual incorreta.')).toBeTruthy();
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: CURRENT } });
  expect(screen.queryByText('Senha atual incorreta.')).toBeNull();
});

it('[RF-IDF-SENHA-007] C04 a senha atual recusada pelo serviço, ou vazia, dá a mesma mensagem', async () => {
  const { change } = await open(async () => Promise.reject(refusal(400, 'current-password-incorrect')));
  save('', NEXT);
  expect(await screen.findByText('Senha atual incorreta.')).toBeTruthy();
  expect(change).not.toHaveBeenCalled();
  save(CURRENT, NEXT);
  await waitFor(() => expect(change).toHaveBeenCalledTimes(1));
  expect(await screen.findByText('Senha atual incorreta.')).toBeTruthy();
});

it('[RF-IDF-SENHA-006] C05 muitas tentativas com a senha atual', async () => {
  await open();
  save('locked password', NEXT);
  expect((await screen.findByRole('alert')).textContent).toBe('Muitas tentativas. Espere alguns minutos e tente de novo.');
});

it.each([
  ['C01', 'curta', 'Use de 10 a 64 caracteres.'],
  ['C03', DEV_USER.email!, 'Escolha uma senha diferente do seu e-mail.'],
])('[RF-IDF-SENHA-005] %s a nova senha "%s" é recusada antes de enviar', async (_case, next, message) => {
  const { change, signIn } = await open();
  save(CURRENT, next);
  expect(await screen.findByText(message)).toBeTruthy();
  expect(signIn).not.toHaveBeenCalled();
  expect(change).not.toHaveBeenCalled();
});

it('[RF-IDF-SENHA-005] C04 a nova senha comum é recusada pelo serviço', async () => {
  await open(async () => Promise.reject(refusal(400, 'password-common')));
  save(CURRENT, 'common password');
  expect(await screen.findByText('Essa senha é muito comum. Escolha outra.')).toBeTruthy();
});

it('falha de rede: avisa e continua na tela', async () => {
  await open(async () => Promise.reject(new TypeError('offline')));
  save(CURRENT, NEXT);
  expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível concluir. Verifique a conexão e tente de novo.');
  expect(screen.getByRole('button', { name: 'Salvar' })).toBeTruthy();
});

it('envia CMD-ChangePassword, sem Idempotency-Key', async () => {
  const request = vi.fn(async () => ({ data: undefined }));
  await createHttpAccountGateway({ request } as unknown as HttpClient).changePassword(CURRENT, NEXT);
  expect(request).toHaveBeenCalledWith({ method: 'POST', path: '/api/family/v1/commands/ChangePassword', body: { currentPassword: CURRENT, newPassword: NEXT } });
});

it('[RF-IDF-SENHA-005] C05 Indicação ao digitar: a nova senha diz se o tamanho já está certo', async () => {
  await open();
  const type = (value: string) => fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value } });
  type('minha f');
  expect(screen.getByText('De 10 a 64 caracteres · faltam 3')).toBeTruthy();
  type('minha frase');
  expect(screen.getByText('De 10 a 64 caracteres · tamanho certo')).toBeTruthy();
});
