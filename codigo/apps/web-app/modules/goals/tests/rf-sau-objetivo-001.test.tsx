// @vitest-environment jsdom
// RF-SAU-OBJETIVO-001 Listar e ver os objetivos do membro, on the web-app over the fake health gateway.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-001 Listar e ver os objetivos do membro', () => {
  it('[RF-SAU-OBJETIVO-001] C01 Lista', async () => {
    await renderGoals('/goals');
    expect(await screen.findByText('Chegar a 78 kg')).toBeTruthy();
    expect(screen.getByText('Reduzir a cintura para 86 cm')).toBeTruthy();
    const weight = screen.getByText('Chegar a 78 kg').closest('a')!;
    expect(within(weight).getByText('81,4')).toBeTruthy();
    expect(within(weight).getByText('58% concluído')).toBeTruthy();
    expect(within(weight).getByText('faltam 3,4 kg')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-001] C02 Sem objetivos', async () => {
    await renderGoals('/goals?member=m-marina');
    expect(await screen.findByText('Nenhum objetivo ainda')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Criar o primeiro objetivo' })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-001] C03 Outro adulto', async () => {
    await renderGoals('/goals?member=m-guilherme', { edit: (s) => (s.viewerMemberId = MARINA) });
    expect(await screen.findByText('Chegar a 78 kg')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Guilherme/ }).getAttribute('aria-pressed')).toBe('true');
  });
});
