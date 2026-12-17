// @vitest-environment jsdom
// RF-SAU-EXECUCAO-010 Sessão guiada de um dependente, on the web-app over the fake gateways.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-010 Sessão guiada de um dependente', () => {
  it('[RF-SAU-EXECUCAO-010] C01 Responsável conduz', async () => {
    const fake = await open('/workouts/session?state=dependente&member=m-theo');
    expect(await heading('Remada unilateral com halter')).toBeTruthy();
    expect(screen.getByText('Treino do Theo · registrado por você')).toBeTruthy();
    expect(screen.getByText('Corpo todo A · Theo')).toBeTruthy();
    expect(sessionOf(fake, THEO).memberId).toBe(THEO);
    cleanup();
    await open('/workouts/session/summary?member=m-theo', { fake });
    await heading('Resumo do treino');
    await click('Salvar treino');
    await click('Salvar assim');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.session.memberId).toBe(THEO);
    expect(fake.state.session.finished[0]!.options.recordedBy).toBe(GUILHERME);
  });

  it('[RF-SAU-EXECUCAO-010] C02 Dependente com conta', async () => {
    const fake = await open('/workouts/session?workout=free', {
      edit: (f) => {
        f.state.household.members.push({ memberId: 'm-lia', displayName: 'Lia', kind: 'dependent', hasLinkedAccount: true, isGuardianOf: false });
        f.state.household.viewerMemberId = 'm-lia';
      },
    });
    expect(await screen.findByRole('heading', { name: 'Treino livre' })).toBeTruthy();
    expect(sessionOf(fake, 'm-lia').memberId).toBe('m-lia');
    expect(screen.queryByText(/registrado por você/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-010] C03 Sessões simultâneas na família', async () => {
    const fake = await open('/workouts/session?state=serie&workout=w-legs-1', { edit: (f) => (f.state.household.viewerMemberId = MARINA) });
    await waitFor(() => expect(sessionOf(fake, MARINA)?.workoutId).toBe('w-legs-1'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(sessionOf(fake, GUILHERME).workoutId).toBe('w-pull-1');
    expect(fake.state.session.sessions.size).toBe(2);
  });
});
