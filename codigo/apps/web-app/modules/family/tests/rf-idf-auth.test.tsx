// @vitest-environment jsdom
// Account actions on the own profile of the family module (PerfilAdulto): sign out and delete the account.
import { HttpError } from '@mfp/web-networking';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, button, dialog, member, renderFamily } from './harness.tsx';

afterEach(cleanup);

describe('RF-IDF-AUTH-008 Sair da conta', () => {
  it('[RF-IDF-AUTH-008] C02 Sair da conta não é sair da família: ao entrar de novo continua membro, com o mesmo papel', async () => {
    const state = createFakeState(() => NOW);
    const { session } = await renderFamily('/family/members/m-marina1', { state, as: 'u-marina' });
    fireEvent.click(await button('Sair da conta'));
    const box = await dialog();
    expect(box.textContent).toContain('Você continua na família');
    fireEvent.click(within(box).getByRole('button', { name: 'Sair da conta' }));
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
    // Nothing changed in the family.
    expect(member(state, 'm-marina1')).toMatchObject({ status: 'active', role: 'member', userId: 'u-marina' });
    expect(state.users.get('u-marina')?.familyId).toBe('f-1');

    // Signs in again with the same Google account.
    cleanup();
    await renderFamily('/family/members/m-marina1', { state, as: 'u-marina' });
    expect(await screen.findByText('Seu perfil')).toBeTruthy();
    expect(screen.getAllByText('Família de Guilherme').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Membro').length).toBeGreaterThan(0);
  });
});

describe('RF-IDF-AUTH-010 Excluir conta', () => {
  it('[RF-IDF-AUTH-010] C03 Único administrador ou único adulto ativo: a confirmação diz que a família deixa de existir e lista quem perde o acesso e o que é excluído', async () => {
    const state = createFakeState(() => NOW);
    await renderFamily('/family/members/m-guilherme', { state });
    fireEvent.click(await button('Excluir conta'));
    const box = await dialog();
    expect(box.textContent).toContain('Excluir sua conta e a família?');
    const items = within(box).getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual([
      'Você é o único administrador ou o único adulto ativo: a Família de Guilherme deixa de existir.',
      'Perdem o acesso: Marina. Os convites pendentes deixam de funcionar.',
      'São excluídos: Lia, os convites e todos os dados da família.',
      'Não dá para desfazer.',
    ]);
    fireEvent.click(within(box).getByRole('button', { name: 'Excluir conta e família' }));
    await waitFor(() => expect(state.families.has('f-1')).toBe(false));
    expect(state.users.has('u-guilherme')).toBe(false);
    expect(state.users.get('u-marina')?.familyId).toBeUndefined();
  });

  it('[RF-IDF-AUTH-010] C03 único adulto ativo (sem outros adultos): a família e os dependentes são excluídos', async () => {
    const state = createFakeState(() => NOW);
    const family = state.families.get('f-1')!;
    family.members = family.members.filter((m) => m.memberId !== 'm-marina1');
    state.users.get('u-marina')!.familyId = undefined;
    await renderFamily('/family/members/m-guilherme', { state });
    fireEvent.click(await button('Excluir conta'));
    const box = await dialog();
    const items = within(box).getAllByRole('listitem').map((li) => li.textContent);
    expect(items[1]).toBe('Os convites pendentes deixam de funcionar.');
    expect(items[2]).toBe('São excluídos: Lia, os convites e todos os dados da família.');
    fireEvent.click(within(box).getByRole('button', { name: 'Excluir conta e família' }));
    await waitFor(() => expect(state.families.has('f-1')).toBe(false));
  });

  it('[RF-IDF-AUTH-010] C02 depois de excluir, sai do app na hora: não espera leituras de uma conta que não existe mais (DIV-553)', async () => {
    const state = createFakeState(() => NOW);
    const fake = createFakeFamilyGateway(state);
    let readsAfterDeletion = 0;
    // Once the account is gone, a read of it never answers.
    const until = <A extends unknown[], R>(read: (...args: A) => Promise<R>) => (...args: A): Promise<R> => {
      if (state.users.has('u-guilherme')) return read(...args);
      readsAfterDeletion += 1;
      return new Promise<R>(() => undefined);
    };
    const { session } = await renderFamily('/family/members/m-guilherme', {
      state,
      gateway: {
        getMyContext: until(fake.getMyContext),
        getFamily: until(fake.getFamily),
        listMembers: until(fake.listMembers),
        getMemberProfile: until(fake.getMemberProfile),
        listPendingInvites: until(fake.listPendingInvites),
      },
    });
    fireEvent.click(await button('Excluir conta'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Excluir conta e família' }));
    await waitFor(() => expect(session.getSnapshot().status).toBe('anonymous'));
    expect(state.users.has('u-guilherme')).toBe(false);
    expect(readsAfterDeletion).toBe(0);
  });

  it('[RF-IDF-AUTH-010] C02 a reautenticação pedida antes de excluir é um login novo da pessoa, e não a sessão que já existe (DIV-2141)', async () => {
    const { session } = await renderFamily('/family/members/m-guilherme', {
      gateway: {
        deleteUserAccount: async () => {
          throw new HttpError({ kind: 'http', status: 403, problem: { code: 'reauthentication-required' } as never, correlationId: 'c' });
        },
      },
    });
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue();
    fireEvent.click(await button('Excluir conta'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Excluir conta e família' }));
    fireEvent.click(await button('Entrar de novo'));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith({ returnTo: '/family/members/m-guilherme', reauthenticate: true }));
  });
});
