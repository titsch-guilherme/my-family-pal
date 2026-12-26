// @vitest-environment jsdom
// The people of the local fake that open the states of the invite and the dependent (dev server and capture script).
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeStateFor, type FakePersona } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, button, renderFamily } from './harness.tsx';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const PEDRO = '/invite/token-pedro-0000000000000';
const LIA = '/invite/token-lia-00000000000000000';

describe('personas of the local fake', () => {
  it.each<[FakePersona, string, string | RegExp]>([
    ['outrafamilia', PEDRO, 'Você já participa da Casa Silva'],
    ['unicoadulto', PEDRO, 'Você já participa da Casa Silva'],
    ['unicoadmin', PEDRO, 'Antes de sair, escolha outro administrador'],
    ['outrafamilia', LIA, 'Esta conta já está em uma família'],
    ['vinculopendente', '/family/members/m-lia1', 'Vínculo pendente'],
    ['vinculada', '/family/members/m-lia1', 'Vinculada'],
    ['removida', '/family/create', /Você não faz mais parte da .*Casa Silva/],
  ])('%s em %s', async (persona, path, text) => {
    await renderFamily(path, { state: createFakeStateFor(persona, () => NOW) });
    expect(await screen.findByText(text)).toBeTruthy();
  });

  it('vinculada: quem administra pode desvincular e converter', async () => {
    await renderFamily('/family/members/m-lia1', { state: createFakeStateFor('vinculada', () => NOW) });
    expect(await button('Desvincular')).toBeTruthy();
    expect(await button('Converter em perfil adulto')).toBeTruthy();
  });
});
