// @vitest-environment jsdom
// RF-SAU-OBJETIVO-003 Ver andamento do objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-003 Ver andamento do objetivo', () => {
  it('[RF-SAU-OBJETIVO-003] C01 Andamento', async () => {
    await renderGoals('/goals/g-weight');
    expect(await screen.findByRole('heading', { name: 'Chegar a 78 kg' })).toBeTruthy();
    expect(screen.getByText('81,4 kg', { selector: 'dd, dd *' })).toBeTruthy();
    expect(screen.getByText('78 kg')).toBeTruthy();
    expect(screen.getByText('58% concluído')).toBeTruthy();
    expect(screen.getByText('3,4 kg')).toBeTruthy();
    expect(screen.getByRole('group', { name: /^Peso: de 85,4 kg em 13 out a 81,4 kg em 8 dez; alvo 78/ })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado', async () => {
    await renderGoals('/goals');
    const card = (await screen.findByText('Nadar 2 km contínuos')).closest('button')!;
    expect(within(card).getByText('100% concluído')).toBeTruthy();
    fireEvent.click(card);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Concluir objetivo' })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-003] C03 Prazo', async () => {
    await renderGoals('/goals/g-weight');
    expect(await screen.findByText('31 mar')).toBeTruthy();
    expect(screen.getByText('Prazo · faltam 111 dias')).toBeTruthy();
  });
});
