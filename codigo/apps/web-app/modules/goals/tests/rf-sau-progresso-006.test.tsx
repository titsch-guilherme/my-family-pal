// @vitest-environment jsdom
// RF-SAU-PROGRESSO-006 Registrar progresso de um dependente e do próprio dependente com conta, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, THEO } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

const sheet = () => screen.findByRole('dialog');

describe('RF-SAU-PROGRESSO-006 Registrar progresso de um dependente e do próprio dependente com conta', () => {
  const record = async (value: string) => {
    await click('Registrar');
    const form = await sheet();
    fireEvent.change(within(form).getByRole('textbox', { name: /Nado contínuo/ }), { target: { value } });
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
  };

  it('[RF-SAU-PROGRESSO-006] C01 Responsável registra', async () => {
    const { state } = await renderGoals('/goals/g-theo-swim');
    expect(await screen.findByText(/Você é responsável por ele/)).toBeTruthy();
    await record('40');
    await waitFor(() => expect(state.entries.find((e) => e.memberId === THEO && e.value === 40)?.createdBy).toBe(GUILHERME));
  });

  it('[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio', async () => {
    const { state } = await renderGoals('/goals/g-theo-swim', { variant: 'theoViewer' });
    await record('40');
    await waitFor(() => expect(state.entries.find((e) => e.memberId === THEO && e.value === 40)?.createdBy).toBe(THEO));
  });

  it('[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio: sem escolha de pessoa em Medidas', async () => {
    await renderGoals('/measurements', { variant: 'theoViewer' });
    expect(await screen.findByRole('heading', { name: 'Medidas' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'De quem são os dados' })).toBeNull();
  });

  it('[RF-SAU-PROGRESSO-006] C03 Dependente não registra de outro', async () => {
    const { gateway } = await renderGoals('/measurements?member=m-guilherme', { variant: 'theoViewer' });
    expect(await screen.findByRole('heading', { name: 'Medidas' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Guilherme|Marina/ })).toBeNull();
    await expect(gateway.recordProgress({ memberId: GUILHERME, measureId: 'body-weight', unit: 'kg', value: 80, date: '2026-12-10' })).rejects.toMatchObject({ status: 403 });
  });

  // Every active adult of the family is a guardian of its dependents (DIV-015): an adult without that relation is one
  // outside Pedro's family, who does not see him and is refused.
  it('[RF-SAU-PROGRESSO-006] C04 Quem não é da família', async () => {
    const { gateway } = await renderGoals('/goals?member=m-theo', { edit: (s) => (s.members = s.members.filter((m) => m.memberId !== THEO)) });
    expect(await screen.findByText('Chegar a 78 kg')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Theo/ })).toBeNull();
    await expect(gateway.recordProgress({ memberId: THEO, performanceName: 'Nado contínuo', unit: 'm', value: 40, date: '2026-12-10' })).rejects.toMatchObject({ status: 403 });
  });

  it('DIV-015 an adult who is not an admin nor flagged as guardian sees and records the dependent', async () => {
    const { state } = await renderGoals('/measurements', { edit: (s) => (s.members = s.members.map((m) => (m.memberId === THEO ? { ...m, isGuardianOf: false } : m))) });
    expect(await screen.findByRole('link', { name: /Theo/ })).toBeTruthy();
    cleanup();
    const again = await renderGoals('/goals?member=m-theo', { state });
    expect(await screen.findByText('Nadar 50 m contínuos')).toBeTruthy();
    await again.gateway.recordProgress({ memberId: THEO, performanceName: 'Nado contínuo', unit: 'm', value: 40, date: '2026-12-08' });
  });
});
