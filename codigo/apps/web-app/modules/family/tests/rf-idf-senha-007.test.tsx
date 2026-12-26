// @vitest-environment jsdom
// RF-IDF-SENHA-007 C01 to C03 in the own profile of who has a family.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { renderFamily } from './harness.tsx';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});
/** The simulated session of an account with a password, with the toggle on (`?session=with-password`). */
const withPassword = () => sessionStorage.setItem('mfp.dev-session.password', '1');
const OWN = '/family/members/m-guilherme';

it('[RF-IDF-SENHA-007] C01 Item no perfil: a conta com senha vê "Trocar senha", junto de "Sair da conta" e "Excluir conta"', async () => {
  withPassword();
  await renderFamily(OWN);
  expect((await screen.findByRole('link', { name: 'Trocar senha' })).getAttribute('href')).toBe('/account/change-password');
  expect(screen.getByText('E-mail e senha · Administrador')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Excluir conta' })).toBeTruthy();
});

it('[RF-IDF-SENHA-007] C01 o item não aparece no perfil de outra pessoa', async () => {
  withPassword();
  await renderFamily('/family/members/m-marina1');
  await screen.findByText('Conta Google · Membro');
  expect(screen.queryByRole('link', { name: 'Trocar senha' })).toBeNull();
});

it('[RF-IDF-SENHA-007] C02 Conta só com Google: o item não aparece', async () => {
  await renderFamily(OWN);
  await screen.findByText('Conta Google · Administrador');
  expect(screen.queryByRole('link', { name: 'Trocar senha' })).toBeNull();
});

it('[RF-IDF-SENHA-007] C03 de volta da troca, o perfil avisa que as outras sessões terminaram', async () => {
  withPassword();
  await renderFamily({ pathname: OWN, state: { passwordChanged: true } });
  expect(await screen.findByText('Senha trocada. Saímos da sua conta nos outros aparelhos.')).toBeTruthy();
});
