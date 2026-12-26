// @vitest-environment jsdom
// RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso, na execução do web: o som da conta toca nos pulsos e no sinal
// final; desligado no menu da execução, nada toca.
import { configureMemberPreferences, refreshMemberPreferences } from '@mfp/web-navigation';
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { heading, open, sessionOf } from './session-helpers.ts';

async function chooseSound(value: 'classic' | 'low' | null): Promise<void> {
  configureMemberPreferences(
    { load: async () => ({ dismissedNotices: [], ...(value ? { restSound: { value, updatedAt: '2026-12-08T12:00:00.000Z' } } : {}) }), save: async () => undefined },
    { member: 'u-sound', storage: null },
  );
  await refreshMemberPreferences();
}

async function runRest(edit?: Parameters<typeof open>[1]) {
  const fake = await open('/workouts/session?state=descanso', edit);
  await heading('Pullover com halter');
  const endsAt = sessionOf(fake).rest!.endsAt;
  for (const left of [3, 2, 1]) {
    fake.state.household.now = endsAt - left * 1000;
    await waitFor(() => expect(document.body.textContent).toContain(`0:0${left}`));
    if (fake.device.sound) await waitFor(() => expect(fake.device.pulses).toBe(4 - left));
  }
  fake.state.household.now = endsAt;
  await screen.findByText('Descanso acabou');
  return fake;
}

describe('RF-SAU-EXECUCAO-014 (mockado, execução)', () => {
  afterEach(() => {
    cleanup();
    configureMemberPreferences(null);
  });

  it('[RF-SAU-EXECUCAO-014] C01 Som padrão: sem escolha, o descanso termina com o Clássico', async () => {
    await chooseSound(null);
    const fake = await runRest();
    await waitFor(() => expect(fake.device.sounds.at(-1)).toBe('classic:final'));
    expect(fake.device.sounds.slice(0, 3)).toEqual(['classic:pulse', 'classic:pulse', 'classic:pulse']);
  });

  it('[RF-SAU-EXECUCAO-014] C02 Escolher o som grave: os próximos descansos terminam com o Grave', async () => {
    await chooseSound('low');
    const fake = await runRest();
    await waitFor(() => expect(fake.device.sounds).toEqual(['low:pulse', 'low:pulse', 'low:pulse', 'low:final']));
  });

  it('[RF-SAU-EXECUCAO-014] C03 A escolha vale em todos os aparelhos: a feita em outro chega da conta e vale no descanso', async () => {
    await chooseSound('classic');
    // Picked on the phone after this browser had read the account.
    await chooseSound('low');
    const fake = await runRest();
    await waitFor(() => expect(fake.device.sounds.at(-1)).toBe('low:final'));
  });

  it('[RF-SAU-EXECUCAO-014] C04 Som desligado na execução: com o Grave escolhido, nada toca, e o aparelho só vibra', async () => {
    await chooseSound('low');
    const fake = await runRest({ edit: (f) => (f.device.sound = false) });
    expect(fake.device.sounds).toEqual([]);
    await waitFor(() => expect(fake.device.vibrations).toBe(1));
  });
});
