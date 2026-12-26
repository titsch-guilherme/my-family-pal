// @vitest-environment jsdom
// Preferências no web (TELA-IDF-PREFERENCIAS; RF-IDF-MEMBRO-011 e -012, ADR-0082): idioma e unidades da conta, salvos na
// hora pelo store de preferências do membro (@mfp/web-navigation), sem botão de salvar.
import { configureMemberPreferences, getMemberPreferences, updateMemberPreferences, type PreferencesUpdate } from '@mfp/web-navigation';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeStateFor } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, renderFamily } from './harness.tsx';

// Each test starts with a fresh account in the store; `sent` is what went to CMD-UpdateMyPreferences.
let sent: PreferencesUpdate[] = [];
beforeEach(() => {
  sent = [];
  // One second per change, so two changes in a row never tie (the newer one wins only when strictly newer, ADR-0070)
  let tick = 0;
  configureMemberPreferences({ load: async () => ({ dismissedNotices: [] }), save: async (update) => void sent.push(update) }, { member: 'u-guilherme', storage: null, now: () => new Date(Date.UTC(2026, 11, 18, 12, 0, tick++)) });
});
afterEach(() => {
  cleanup();
  configureMemberPreferences(null);
});

const row = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}`) });
const sheet = () => screen.findByRole('dialog');

describe('RF-IDF-MEMBRO-011 Idioma do app escolhido pelo usuário', () => {
  it('[RF-IDF-MEMBRO-011] C02 escolher English (US) grava o idioma na conta, sem botão de salvar', async () => {
    await renderFamily('/family/preferences');
    expect((await row('Idioma')).textContent).toContain('Idioma do sistema');
    fireEvent.click(await row('Idioma'));
    fireEvent.click(within(await sheet()).getByRole('radio', { name: 'English (US)' }));
    expect(getMemberPreferences().preferences.language?.value).toBe('en-US');
    await waitFor(() => expect(sent.at(-1)?.language?.value).toBe('en-US'));
  });

  it('[RF-IDF-MEMBRO-011] C05 voltar ao idioma do sistema grava null', async () => {
    updateMemberPreferences({ language: 'en-US' });
    await renderFamily('/family/preferences');
    expect((await row('Idioma')).textContent).toContain('English (US)');
    fireEvent.click(await row('Idioma'));
    fireEvent.click(within(await sheet()).getByRole('radio', { name: /Idioma do sistema/ }));
    expect(getMemberPreferences().preferences.language?.value).toBeNull();
  });

  it('[RF-IDF-MEMBRO-011] C07 dependente com conta vinculada abre Preferências pela aba Família e escolhe o próprio idioma', async () => {
    const state = createFakeStateFor('dependente', () => NOW);
    await renderFamily('/family', { state, as: state.currentUserId });
    fireEvent.click(await screen.findByRole('link', { name: /Preferências/ }));
    expect(await screen.findByText('Mudam só o que você vê. Os adultos da família continuam cuidando do seu perfil.')).toBeTruthy();
    fireEvent.click(await row('Idioma'));
    fireEvent.click(within(await sheet()).getByRole('radio', { name: 'Português (Brasil)' }));
    expect(getMemberPreferences().preferences.language?.value).toBe('pt-BR');
  });
});

describe('RF-IDF-MEMBRO-012 Unidades de medida', () => {
  it('[RF-IDF-MEMBRO-012] C01 sem escolha, as unidades seguem o idioma (pt-BR: Internacional)', async () => {
    await renderFamily('/family/preferences');
    expect((await row('Unidades')).textContent).toContain('Internacional (kg, cm, g)');
  });

  it('[RF-IDF-MEMBRO-012] C02 no modo simples, Imperial (EUA) troca as quatro unidades de uma vez', async () => {
    await renderFamily('/family/preferences');
    fireEvent.click(await row('Unidades'));
    fireEvent.click(within(await sheet()).getByRole('radio', { name: /Imperial \(EUA\)/ }));
    expect(getMemberPreferences().preferences.units?.value).toEqual({ bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' });
    expect((await row('Unidades')).textContent).toContain('Imperial (EUA) (lb, in, oz)');
  });

  it('[RF-IDF-MEMBRO-012] C03 no modo granular, cada tipo de medida tem a própria unidade', async () => {
    await renderFamily('/family/preferences');
    fireEvent.click(await row('Unidades'));
    const panel = await sheet();
    fireEvent.click(within(panel).getByRole('radio', { name: /Personalizar por tipo de medida/ }));
    const load = within(panel).getByRole('radiogroup', { name: 'Carga dos treinos' });
    fireEvent.click(within(load).getByRole('radio', { name: 'lb' }));
    expect(getMemberPreferences().preferences.units?.value).toEqual({ bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' });
    expect(within(panel).getByText('Energia fica sempre em kcal, e dobras cutâneas, em mm.')).toBeTruthy();
    expect((await row('Unidades')).textContent).toContain('Personalizado');
  });
});

describe('RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso', () => {
  it('[RF-SAU-EXECUCAO-014] C01 Som padrão: sem escolha, Preferências mostra o Clássico', async () => {
    await renderFamily('/family/preferences');
    expect((await row('Som do fim do descanso')).textContent).toContain('Clássico');
    fireEvent.click(await row('Som do fim do descanso'));
    const s = await sheet();
    expect(within(s).getByText('Toca nos últimos 3 segundos do descanso. Para desligar, use o menu da execução do treino.')).toBeTruthy();
    expect((within(s).getByRole('radio', { name: /Clássico/ }) as HTMLInputElement).checked).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-014] C02 Escolher o som grave grava na conta, sem botão de salvar', async () => {
    await renderFamily('/family/preferences');
    fireEvent.click(await row('Som do fim do descanso'));
    fireEvent.click(within(await sheet()).getByRole('radio', { name: /Grave/ }));
    expect(getMemberPreferences().preferences.restSound?.value).toBe('low');
    await waitFor(() => expect(sent.at(-1)?.restSound?.value).toBe('low'));
    expect((await row('Som do fim do descanso')).textContent).toContain('Grave');
  });

  it('[RF-SAU-EXECUCAO-014] C02 Escolher o som grave toca o Grave uma vez, com os três toques e o sinal final', async () => {
    const tones: { hz: number; at: number }[] = [];
    const param = () => ({ value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined });
    vi.stubGlobal('AudioContext', class {
      currentTime = 0;
      destination = {};
      createGain = () => ({ gain: param(), connect: (to: unknown) => to });
      createOscillator = () => {
        const frequency = param();
        return { frequency, connect: (to: unknown) => to, start: (at: number) => void tones.push({ hz: frequency.value, at }), stop: () => undefined };
      };
    });
    try {
      await renderFamily('/family/preferences');
      fireEvent.click(await row('Som do fim do descanso'));
      expect(tones).toEqual([]);
      fireEvent.click(within(await sheet()).getByRole('radio', { name: /Grave/ }));
      expect(tones).toEqual([{ hz: 523.25, at: 0 }, { hz: 523.25, at: 1 }, { hz: 523.25, at: 2 }, { hz: 659.26, at: 3 }]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
