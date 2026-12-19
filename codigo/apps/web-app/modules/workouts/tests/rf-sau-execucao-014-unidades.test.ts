// RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso, camada unitária: o som da conta (Clássico quando ninguém
// escolheu), a forma dos dois sons (RN-SAU-EXECUCAO-013) e o liga e desliga do aparelho.
import { REST_SOUNDS, configureMemberPreferences, refreshMemberPreferences, restSoundChoice } from '@mfp/web-navigation';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeSessionDevice } from '../src/adapters/outbound/fake-session-device.ts';

describe('RF-SAU-EXECUCAO-014 (unitário)', () => {
  afterEach(() => configureMemberPreferences(null));

  it('[RF-SAU-EXECUCAO-014] C01 Som padrão: sem escolha, o som é o Clássico, no tom da r01 e com o sinal final', async () => {
    configureMemberPreferences({ load: async () => ({ dismissedNotices: [] }), save: async () => undefined }, { member: 'u-sound', storage: null });
    await refreshMemberPreferences();
    expect(restSoundChoice()).toBe('classic');
    expect(REST_SOUNDS.classic).toEqual({ pulseHz: 880, pulseMs: 160, finalHz: 880, finalMs: 900 });
    expect(REST_SOUNDS.low.pulseHz).toBeLessThan(REST_SOUNDS.classic.pulseHz);
  });

  it('[RF-SAU-EXECUCAO-014] C04 Som desligado na execução: o aparelho não toca pulso nem sinal final', () => {
    const device = createFakeSessionDevice('granted');
    device.setSound(false);
    device.pulse('low');
    device.restComplete('low');
    expect(device.sounds).toEqual([]);
    expect(device.soundOn()).toBe(false);
  });
});
