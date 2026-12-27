// RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso, camada unitária: o som da conta (Clássico quando ninguém
// escolheu), a forma dos dois sons (RN-SAU-EXECUCAO-013) e o liga e desliga do aparelho.
import { REST_SOUNDS, configureMemberPreferences, refreshMemberPreferences, restSoundChoice } from '@mfp/web-navigation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBrowserSessionDevice } from '../src/adapters/outbound/browser-session-device.ts';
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

  it('[RF-SAU-EXECUCAO-014] C04 Som desligado na execução: no navegador, ligado toca o som pedido, desligado nada toca, e o fim vibra nos dois', () => {
    const tones: number[] = [];
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    const param = () => ({ value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined });
    vi.stubGlobal('AudioContext', class {
      currentTime = 0;
      destination = {};
      createGain = () => ({ gain: param(), connect: (to: unknown) => to });
      createOscillator = () => {
        const frequency = param();
        return { frequency, connect: (to: unknown) => to, start: () => void tones.push(frequency.value), stop: () => undefined };
      };
    });
    try {
      const device = createBrowserSessionDevice();
      device.setSound(true);
      device.pulse('low');
      device.restComplete('low');
      expect(tones).toEqual([523.25, 659.26]);
      device.setSound(false);
      device.pulse('low');
      device.restComplete('low');
      expect(tones).toHaveLength(2);
      expect(vibrate).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
